import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import { initDatabase, get, all, run } from './db/database.js';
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

app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password, role } = req.body;
    const user = await get('SELECT * FROM users WHERE LOWER(username) = LOWER(?)', [
      String(username || '').trim(),
    ]);
    if (!user || (role && user.role !== role)) {
      return res.status(401).json({ error: 'Invalid credentials for selected role.' });
    }
    const valid = await bcrypt.compare(String(password || ''), user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }
    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        name: user.name_en,
        subtitle: user.subtitle,
        classId: user.class_id,
        avatarInitial: user.avatar_initial,
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Authentication error' });
  }
});

app.get('/api/dashboard/:role', authenticate, async (req, res) => {
  try {
    const classes = await all('SELECT * FROM classes');
    const notices = await all('SELECT * FROM notices ORDER BY rowid DESC');
    const gatePasses = await all('SELECT * FROM gate_passes ORDER BY rowid DESC');
    const homework = await all('SELECT * FROM homework ORDER BY rowid DESC');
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
      people: req.user.role === 'administrator' ? INITIAL_STATE.people : [],
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load dashboard' });
  }
});

app.post('/api/notices', authenticate, requireRole('teacher', 'administrator'), async (req, res) => {
  const { title, audience, body } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  const id = `n${Date.now()}`;
  const date = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  await run(
    'INSERT INTO notices (id, title, audience, body, date, author) VALUES (?, ?, ?, ?, ?, ?)',
    [id, title, audience || 'Everyone', body || '', date, req.user.name]
  );
  await logAudit(req.user.username, 'CREATE_NOTICE', id);
  res.status(201).json({ id, title, audience: audience || 'Everyone', body: body || '', date });
});

app.post('/api/gate-passes', authenticate, async (req, res) => {
  const { studentName, className, reason, requestedBy, time } = req.body;
  const id = `gp${Date.now()}`;
  const code = `GP-${Math.floor(1000 + Math.random() * 9000)}`;
  await run(
    'INSERT INTO gate_passes (id, code, student_name, class_name, reason, requested_by, time, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    [id, code, studentName || 'Salim Al Harthi', className || 'Grade 12 - Topaz 12 (T12)', reason || 'Early pickup', requestedBy || req.user.name, time || '11:30 AM', 'Pending']
  );
  await logAudit(req.user.username, 'CREATE_GATE_PASS', code);
  res.status(201).json({ id, code, status: 'Pending' });
});

app.patch('/api/gate-passes/:id', authenticate, requireRole('teacher', 'administrator'), async (req, res) => {
  const { status } = req.body;
  await run('UPDATE gate_passes SET status = ? WHERE id = ?', [status, req.params.id]);
  await logAudit(req.user.username, `GATE_PASS_${String(status).toUpperCase()}`, req.params.id);
  res.json({ id: req.params.id, status });
});

app.post('/api/homework', authenticate, requireRole('teacher', 'administrator'), async (req, res) => {
  const { subject, title, className, due } = req.body;
  if (!title) return res.status(400).json({ error: 'Title is required' });
  const id = `hw${Date.now()}`;
  await run(
    'INSERT INTO homework (id, subject, title, class_name, due, status, author) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [id, subject || 'Mathematics', title, className || 'Grade 12 - Topaz 12 (T12)', due || '18 Dec 2026', 'Open', req.user.name]
  );
  await logAudit(req.user.username, 'CREATE_HOMEWORK', id);
  res.status(201).json({ id, subject, title, className, due, status: 'Open' });
});

app.get('/api/health', (_req, res) => res.json({ ok: true, db: 'sqlite' }));

initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`IPS SMS Production Server running on http://localhost:${PORT}`);
  });
});
