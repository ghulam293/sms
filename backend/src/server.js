import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { initDatabase, get, all, run } from '../../database/database.js';
import { authenticate, requireRole, signToken } from './middleware/auth.js';
import { INITIAL_STATE } from './data/seedData.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

async function logAudit(actor, action, target) {
  await run(
    'INSERT INTO audit_logs (actor, action, target, created_at) VALUES (?, ?, ?, ?)',
    [actor, action, target, new Date().toISOString()]
  );
}

// Auth: bcrypt + active status check + JWT
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password, role } = req.body;
    const user = await get('SELECT * FROM users WHERE LOWER(username) = LOWER(?)', [
      String(username || '').trim(),
    ]);
    if (!user || (role && user.role !== role)) {
      return res.status(401).json({ error: 'Invalid credentials for selected role.' });
    }
    if (user.status !== 'Active') {
      return res.status(403).json({ error: `Account is ${user.status}. Contact administrator.` });
    }
    const valid = await bcrypt.compare(String(password || ''), user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }
    await run('UPDATE users SET last_login = ? WHERE id = ?', [new Date().toISOString(), user.id]);
    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        name: user.name_en,
        nameAr: user.name_ar,
        subtitle: user.subtitle,
        classId: user.class_id,
        department: user.department,
        employeeId: user.employee_id,
        avatarInitial: user.avatar_initial,
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Authentication error' });
  }
});

// Dashboard data (RBAC scoped)
app.get('/api/dashboard/:role', authenticate, async (req, res) => {
  try {
    const classes = await all('SELECT * FROM classes');
    const notices = await all('SELECT * FROM notices ORDER BY rowid DESC');
    const gatePasses = await all('SELECT * FROM gate_passes ORDER BY rowid DESC');
    const homework = await all('SELECT * FROM homework ORDER BY rowid DESC');
    const visitors = await all('SELECT * FROM visitors ORDER BY rowid DESC');
    const invoices =
      req.user.role === 'parent'
        ? await all('SELECT * FROM invoices WHERE parent_id = ?', [req.user.id])
        : await all('SELECT * FROM invoices');

    res.json({
      role: req.user.role,
      classes,
      children: INITIAL_STATE.children,
      notices,
      gatePasses: gatePasses.map((g) => ({
        id: g.id,
        code: g.code,
        studentName: g.student_name,
        className: g.class_name,
        reason: g.reason,
        requestedBy: g.requested_by,
        time: g.time,
        status: g.status,
      })),
      homework: homework.map((h) => ({
        id: h.id,
        subject: h.subject,
        title: h.title,
        className: h.class_name,
        due: h.due,
        status: h.status,
      })),
      academicHub: INITIAL_STATE.academicHub,
      attendance: INITIAL_STATE.attendance,
      exams: INITIAL_STATE.exams,
      reportCards: INITIAL_STATE.reportCards,
      timetable: INITIAL_STATE.timetable,
      substitutions: INITIAL_STATE.substitutions,
      calendar: INITIAL_STATE.calendar,
      messages: INITIAL_STATE.messages,
      fees: invoices,
      visitors,
      people: ['super_admin', 'administrator'].includes(req.user.role)
        ? await all('SELECT id, username, role, name_en as name, email, status FROM users')
        : [],
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
});

// USER MANAGEMENT APIs (Super Admin & Principal)
app.get('/api/users', authenticate, requireRole('super_admin', 'administrator'), async (req, res) => {
  const users = await all(
    'SELECT id, username, role, name_en, name_ar, email, mobile, employee_id, subtitle, class_id, department, status, last_login, created_at FROM users ORDER BY created_at DESC'
  );
  res.json(users);
});

app.post('/api/users', authenticate, requireRole('super_admin', 'administrator'), async (req, res) => {
  try {
    const { username, password, role, name_en, name_ar, email, mobile, employee_id, class_id, department, status } = req.body;
    if (!username || !password || !role || !name_en) {
      return res.status(400).json({ error: 'Username, password, role, and English name are required.' });
    }
    const id = `u${Date.now()}`;
    const hash = await bcrypt.hash(password, 10);
    const now = new Date().toISOString();
    await run(
      `INSERT INTO users (id, username, password_hash, role, name_en, name_ar, email, mobile, employee_id, subtitle, class_id, department, status, avatar_initial, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, username.trim(), hash, role, name_en, name_ar || '', email || '', mobile || '', employee_id || id.toUpperCase(), `${role.replace('_', ' ')}`, class_id || null, department || null, status || 'Active', name_en[0].toUpperCase(), now]
    );
    await logAudit(req.user.username, 'CREATE_USER', username);
    res.status(201).json({ id, username, role, name_en, status: status || 'Active' });
  } catch (err) {
    res.status(400).json({ error: 'Username already exists or invalid data.' });
  }
});

app.patch('/api/users/:id', authenticate, requireRole('super_admin', 'administrator'), async (req, res) => {
  const { status, role, name_en, email, mobile, newPassword } = req.body;
  if (newPassword) {
    const hash = await bcrypt.hash(newPassword, 10);
    await run('UPDATE users SET password_hash = ? WHERE id = ?', [hash, req.params.id]);
    await logAudit(req.user.username, 'RESET_PASSWORD', req.params.id);
  }
  if (status) {
    await run('UPDATE users SET status = ? WHERE id = ?', [status, req.params.id]);
    await logAudit(req.user.username, `SET_STATUS_${status.toUpperCase()}`, req.params.id);
  }
  if (role) {
    await run('UPDATE users SET role = ? WHERE id = ?', [role, req.params.id]);
    await logAudit(req.user.username, `CHANGE_ROLE_${role.toUpperCase()}`, req.params.id);
  }
  if (name_en || email || mobile) {
    await run('UPDATE users SET name_en = COALESCE(?, name_en), email = COALESCE(?, email), mobile = COALESCE(?, mobile) WHERE id = ?', [name_en || null, email || null, mobile || null, req.params.id]);
  }
  res.json({ ok: true });
});

app.delete('/api/users/:id', authenticate, requireRole('super_admin', 'administrator'), async (req, res) => {
  await run('DELETE FROM users WHERE id = ?', [req.params.id]);
  await logAudit(req.user.username, 'DELETE_USER', req.params.id);
  res.json({ ok: true });
});

app.post('/api/users/bulk', authenticate, requireRole('super_admin', 'administrator'), async (req, res) => {
  const { rows } = req.body;
  if (!Array.isArray(rows)) return res.status(400).json({ error: 'Invalid CSV rows' });
  let imported = 0;
  for (const r of rows) {
    if (!r.username || !r.name_en || !r.role) continue;
    try {
      const hash = await bcrypt.hash(r.password || 'Welcome123', 10);
      await run(
        `INSERT INTO users (id, username, password_hash, role, name_en, email, status, avatar_initial, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'Active', ?, ?)`,
        [`u${Date.now()}_${imported}`, r.username.trim(), hash, r.role, r.name_en, r.email || '', r.name_en[0].toUpperCase(), new Date().toISOString()]
      );
      imported++;
    } catch {
      // skip duplicate
    }
  }
  await logAudit(req.user.username, 'BULK_IMPORT_USERS', `${imported} users`);
  res.json({ imported });
});

// ROLE PERMISSIONS MATRIX
app.get('/api/roles/permissions', authenticate, requireRole('super_admin', 'administrator'), async (_req, res) => {
  const perms = await all('SELECT * FROM role_permissions');
  res.json(perms);
});

app.put('/api/roles/permissions', authenticate, requireRole('super_admin'), async (req, res) => {
  const { role, module, field, value } = req.body;
  const allowed = ['can_view', 'can_create', 'can_edit', 'can_delete', 'can_approve', 'can_export', 'can_manage'];
  if (!allowed.includes(field)) return res.status(400).json({ error: 'Invalid permission field' });
  await run(`UPDATE role_permissions SET ${field} = ? WHERE role = ? AND module = ?`, [value ? 1 : 0, role, module]);
  await logAudit(req.user.username, `UPDATE_PERM_${field}`, `${role}:${module}`);
  res.json({ ok: true });
});

// AUDIT LOGS
app.get('/api/audit-logs', authenticate, requireRole('super_admin', 'administrator'), async (_req, res) => {
  const logs = await all('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 50');
  res.json(logs);
});

// ACCOUNTANT: Mark invoice paid
app.patch('/api/invoices/:id', authenticate, requireRole('accountant', 'administrator'), async (req, res) => {
  const { status } = req.body;
  await run('UPDATE invoices SET status = ? WHERE id = ?', [status || 'Paid', req.params.id]);
  await logAudit(req.user.username, 'UPDATE_INVOICE', `${req.params.id}:${status}`);
  res.json({ ok: true });
});

// RECEPTIONIST: Visitors
app.post('/api/visitors', authenticate, requireRole('receptionist', 'administrator'), async (req, res) => {
  const { name, purpose, visiting } = req.body;
  const id = `v${Date.now()}`;
  const timeIn = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  await run('INSERT INTO visitors (id, name, purpose, visiting, time_in, status) VALUES (?, ?, ?, ?, ?, ?)', [id, name, purpose, visiting, timeIn, 'Checked In']);
  await logAudit(req.user.username, 'CHECKIN_VISITOR', name);
  res.status(201).json({ id, name, purpose, visiting, time_in: timeIn, status: 'Checked In' });
});

// NOTICES, GATE PASSES, HOMEWORK
app.post('/api/notices', authenticate, requireRole('teacher', 'administrator', 'receptionist'), async (req, res) => {
  const { title, audience, body } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  const id = `n${Date.now()}`;
  const date = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  await run('INSERT INTO notices (id, title, audience, body, date, author) VALUES (?, ?, ?, ?, ?, ?)', [id, title, audience || 'Everyone', body || '', date, req.user.name]);
  await logAudit(req.user.username, 'CREATE_NOTICE', id);
  res.status(201).json({ id, title, audience: audience || 'Everyone', body: body || '', date });
});

app.post('/api/gate-passes', authenticate, async (req, res) => {
  const { studentName, className, reason, requestedBy, time } = req.body;
  const id = `gp${Date.now()}`;
  const code = `GP-${Math.floor(1000 + Math.random() * 9000)}`;
  await run('INSERT INTO gate_passes (id, code, student_name, class_name, reason, requested_by, time, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)', [id, code, studentName || 'Salim Al Harthi', className || 'Grade 12 - Topaz 12 (T12)', reason || 'Early pickup', requestedBy || req.user.name, time || '11:30 AM', 'Pending']);
  await logAudit(req.user.username, 'CREATE_GATE_PASS', code);
  res.status(201).json({ id, code, status: 'Pending' });
});

app.patch('/api/gate-passes/:id', authenticate, requireRole('teacher', 'administrator', 'receptionist'), async (req, res) => {
  const { status } = req.body;
  await run('UPDATE gate_passes SET status = ? WHERE id = ?', [status, req.params.id]);
  await logAudit(req.user.username, `GATE_PASS_${String(status).toUpperCase()}`, req.params.id);
  res.json({ id: req.params.id, status });
});

app.post('/api/homework', authenticate, requireRole('teacher', 'administrator'), async (req, res) => {
  const { subject, title, className, due } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  const id = `hw${Date.now()}`;
  await run('INSERT INTO homework (id, subject, title, class_name, due, status, author) VALUES (?, ?, ?, ?, ?, ?, ?)', [id, subject || 'Mathematics', title, className || 'Grade 12 - Topaz 12 (T12)', due || '18 Dec 2026', 'Open', req.user.name]);
  await logAudit(req.user.username, 'CREATE_HOMEWORK', id);
  res.status(201).json({ id, subject, title, className, due, status: 'Open' });
});

app.get('/api/health', (_req, res) => res.json({ ok: true, db: 'sqlite' }));

const dbReady = initDatabase();

if (!process.env.VERCEL) {
  dbReady.then(() => {
    app.listen(PORT, () => {
      console.log(`IPS SMS Production Server running on http://localhost:${PORT}`);
    });
  });
}

export default async function handler(req, res) {
  await dbReady;
  return app(req, res);
}
