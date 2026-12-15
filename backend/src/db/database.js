import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.VERCEL ? '/tmp/ips.db' : path.join(__dirname, '../../ips.db');

const db = new DatabaseSync(DB_PATH);

export async function run(sql, params = []) {
  const stmt = db.prepare(sql);
  const res = stmt.run(...params);
  return { lastID: res.lastInsertRowid, changes: res.changes };
}

export async function get(sql, params = []) {
  const stmt = db.prepare(sql);
  return stmt.get(...params);
}

export async function all(sql, params = []) {
  const stmt = db.prepare(sql);
  return stmt.all(...params);
}

export async function initDatabase() {
  await run(`CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL,
    name_en TEXT NOT NULL,
    name_ar TEXT,
    email TEXT,
    mobile TEXT,
    employee_id TEXT,
    subtitle TEXT,
    class_id TEXT,
    department TEXT,
    status TEXT NOT NULL DEFAULT 'Active',
    avatar_initial TEXT,
    last_login TEXT,
    created_at TEXT NOT NULL
  )`);

  await run(`CREATE TABLE IF NOT EXISTS role_permissions (
    role TEXT NOT NULL,
    module TEXT NOT NULL,
    can_view INTEGER DEFAULT 0,
    can_create INTEGER DEFAULT 0,
    can_edit INTEGER DEFAULT 0,
    can_delete INTEGER DEFAULT 0,
    can_approve INTEGER DEFAULT 0,
    can_export INTEGER DEFAULT 0,
    can_manage INTEGER DEFAULT 0,
    PRIMARY KEY (role, module)
  )`);

  await run(`CREATE TABLE IF NOT EXISTS classes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    teacher TEXT NOT NULL,
    scholars INTEGER NOT NULL,
    attendance INTEGER NOT NULL
  )`);

  await run(`CREATE TABLE IF NOT EXISTS students (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    name_ar TEXT,
    class_id TEXT NOT NULL,
    class_name TEXT NOT NULL,
    parent_id TEXT NOT NULL,
    guardian TEXT,
    mobile TEXT,
    status TEXT DEFAULT 'Active'
  )`);

  await run(`CREATE TABLE IF NOT EXISTS attendance (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    class_id TEXT NOT NULL,
    lesson INTEGER NOT NULL,
    student_id TEXT NOT NULL,
    status TEXT NOT NULL CHECK(status IN ('P','L','A','E')),
    registered_by TEXT NOT NULL,
    UNIQUE(date, class_id, lesson, student_id)
  )`);

  await run(`CREATE TABLE IF NOT EXISTS gate_passes (
    id TEXT PRIMARY KEY,
    code TEXT NOT NULL,
    student_name TEXT NOT NULL,
    class_name TEXT NOT NULL,
    reason TEXT NOT NULL,
    requested_by TEXT NOT NULL,
    time TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Pending'
  )`);

  await run(`CREATE TABLE IF NOT EXISTS marks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    class_id TEXT NOT NULL,
    subject TEXT NOT NULL,
    assessment TEXT NOT NULL,
    student_id TEXT NOT NULL,
    score INTEGER NOT NULL,
    entered_by TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    UNIQUE(class_id, subject, assessment, student_id)
  )`);

  await run(`CREATE TABLE IF NOT EXISTS homework (
    id TEXT PRIMARY KEY,
    subject TEXT NOT NULL,
    title TEXT NOT NULL,
    class_name TEXT NOT NULL,
    due TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Open',
    author TEXT NOT NULL
  )`);

  await run(`CREATE TABLE IF NOT EXISTS notices (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    audience TEXT NOT NULL,
    body TEXT,
    date TEXT NOT NULL,
    author TEXT NOT NULL
  )`);

  await run(`CREATE TABLE IF NOT EXISTS invoices (
    id TEXT PRIMARY KEY,
    family TEXT NOT NULL,
    parent_id TEXT NOT NULL,
    amount TEXT NOT NULL,
    due TEXT NOT NULL,
    status TEXT NOT NULL
  )`);

  await run(`CREATE TABLE IF NOT EXISTS visitors (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    purpose TEXT NOT NULL,
    visiting TEXT NOT NULL,
    time_in TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'Checked In'
  )`);

  await run(`CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    target TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`);

  const existing = await get('SELECT COUNT(*) as count FROM users');
  if (existing.count === 0) {
    const now = new Date().toISOString();
    const hash = (pw) => bcrypt.hashSync(pw, 10);

    const seedUsers = [
      ['super1', 'superadmin', hash('super123'), 'super_admin', 'Eng. Tariq Al Zadjali', 'م. طارق الزدجالي', 'superadmin@ips.edu.om', '+968 9100 0001', 'SYS-001', 'Super Administrator · IT & Systems', null, 'IT & Systems', 'Active', 'T', now],
      ['admin1', 'admin', hash('admin123'), 'administrator', 'Dr. Fawzia Shakir', 'د. فوزية شاكر', 'fawzia@ips.edu.om', '+968 9100 0002', 'ADM-001', 'Principal · International Pioneers School', null, 'Administration', 'Active', 'D', now],
      ['vp1', 'vp', hash('vp123'), 'vice_principal', 'Mr. Khalid Al Maskari', 'أ. خالد المسكري', 'khalid.vp@ips.edu.om', '+968 9100 0003', 'VP-001', 'Vice Principal · Academic Coordinator', null, 'Academics', 'Active', 'K', now],
      ['teacher1', 'asma', hash('teach123'), 'teacher', 'Ms. Asma Ali Khaja', 'أ. أسماء علي خاجة', 'asma@ips.edu.om', '+968 9100 0004', 'TCH-012', 'Teacher · Grade 12 - Topaz 12 (T12)', 'T12', 'Mathematics', 'Active', 'A', now],
      ['student1', 'student1', hash('student123'), 'student', 'Salim Al Harthi', 'سالم الحارثي', 'salim.s@ips.edu.om', '+968 9000 0001', 'STU-1201', 'Student · Grade 12 - Topaz 12 (T12)', 'T12', 'Grade 12', 'Active', 'S', now],
      ['parent1', 'parent1', hash('parent123'), 'parent', 'Mr. Hamdan Al Harthi', 'أ. حمدان الحارثي', 'hamdan@parent.ips.om', '+968 9000 0001', 'PAR-001', 'Parent · Salim · Layla', null, null, 'Active', 'H', now],
      ['acc1', 'accountant', hash('acc123'), 'accountant', 'Mrs. Nadia Al Riyami', 'أ. نادية الريامية', 'accounts@ips.edu.om', '+968 9100 0005', 'FIN-001', 'Accountant · Finance Office', null, 'Finance', 'Active', 'N', now],
      ['rec1', 'reception', hash('rec123'), 'receptionist', 'Ms. Huda Al Balushi', 'أ. هدى البلوشية', 'frontdesk@ips.edu.om', '+968 9100 0006', 'OFF-001', 'Receptionist · Front Office', null, 'Office', 'Active', 'H', now],
    ];

    for (const u of seedUsers) {
      await run(
        `INSERT INTO users (id, username, password_hash, role, name_en, name_ar, email, mobile, employee_id, subtitle, class_id, department, status, avatar_initial, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        u
      );
    }

    await run(`INSERT INTO classes (id, name, teacher, scholars, attendance) VALUES
      ('T12', 'Grade 12 - Topaz 12 (T12)', 'Ms. Asma Ali Khaja', 10, 94),
      ('R10', 'Grade 10 - Ruby 10 (R10)', 'Mr. Khamis Al Abri', 3, 92),
      ('E7', 'Grade 7 - Emerald 7 (E7)', 'Ms. Buthaina Al Shamsi', 3, 94),
      ('C4', 'Grade 4 - Coral 4 (C4)', 'Mr. Hilal Al Wahaibi', 3, 93),
      ('P2', 'Grade 2 - Pearl 2 (P2)', 'Ms. Moza Al Hajri', 3, 92)`);

    await run(`INSERT INTO students (id, name, name_ar, class_id, class_name, parent_id, guardian, mobile) VALUES
      ('s1', 'Salim Al Harthi', 'سالم الحارثي', 'T12', 'Grade 12 - Topaz 12 (T12)', 'parent1', 'Mr. Hamdan Al Harthi', '+968 9000 0001'),
      ('s2', 'Layla Al Harthi', 'ليلى الحارثي', 'E7', 'Grade 7 - Emerald 7 (E7)', 'parent1', 'Mr. Hamdan Al Harthi', '+968 9000 0001')`);

    await run(`INSERT INTO notices (id, title, audience, body, date, author) VALUES
      ('n1', 'Term 1 report cards', 'Everyone', 'Term 1 report cards are now available for review.', '13 Dec 2026', 'Dr. Fawzia Shakir'),
      ('n2', 'Moderation sheets', 'Teachers', 'Please submit all Term 1 moderation sheets by Thursday 17 December.', '11 Dec 2026', 'Dr. Fawzia Shakir')`);

    await run(`INSERT INTO gate_passes (id, code, student_name, class_name, reason, requested_by, time, status) VALUES
      ('gp1', 'GP-1043', 'Salim Al Harthi', 'Grade 12 - Topaz 12 (T12)', 'Medical appointment', 'Mr. Hamdan Al Harthi', '11:30 AM', 'Pending')`);

    await run(`INSERT INTO homework (id, subject, title, class_name, due, status, author) VALUES
      ('hw1', 'Mathematics', 'Practice set 6, questions 1-15', 'Grade 12 - Topaz 12 (T12)', '17 Dec 2026', 'Open', 'Ms. Asma Ali Khaja'),
      ('hw2', 'Chemistry', 'Balance the ten given equations', 'Grade 12 - Topaz 12 (T12)', '18 Dec 2026', 'Open', 'Ms. Asma Ali Khaja')`);

    await run(`INSERT INTO invoices (id, family, parent_id, amount, due, status) VALUES
      ('inv1', 'Al Harthi Family (Salim & Layla)', 'parent1', 'OMR 870.000', '30 Dec 2026', 'Unpaid'),
      ('inv2', 'Al Balushi Family', 'parent2', 'OMR 780.000', '01 Dec 2026', 'Overdue'),
      ('inv3', 'Al Lawati Family', 'parent3', 'OMR 780.000', '01 Dec 2026', 'Overdue')`);

    await run(`INSERT INTO visitors (id, name, purpose, visiting, time_in, status) VALUES
      ('v1', 'Mr. Rashid Al Rawahi', 'Parent Inquiry', 'Principal Office', '09:15 AM', 'Checked In')`);

    // Seed default role permissions matrix
    const modules = ['Users', 'Students', 'Teachers', 'Attendance', 'Exams', 'Report Cards', 'Fees', 'Gate Passes', 'Notices'];
    const roles = ['super_admin', 'administrator', 'vice_principal', 'teacher', 'student', 'parent', 'accountant', 'receptionist'];
    for (const r of roles) {
      for (const m of modules) {
        const isAdmin = r === 'super_admin' || r === 'administrator';
        const canView = isAdmin || (r === 'teacher' && ['Students', 'Attendance', 'Exams', 'Report Cards', 'Gate Passes', 'Notices'].includes(m)) || (r === 'accountant' && m === 'Fees') || (r === 'receptionist' && ['Students', 'Gate Passes', 'Notices'].includes(m)) || (r === 'vice_principal' && ['Students', 'Teachers', 'Attendance', 'Exams', 'Report Cards'].includes(m)) ? 1 : 0;
        const canManage = isAdmin ? 1 : 0;
        await run(
          `INSERT OR IGNORE INTO role_permissions (role, module, can_view, can_create, can_edit, can_delete, can_approve, can_export, can_manage)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [r, m, canView, isAdmin ? 1 : 0, isAdmin ? 1 : 0, r === 'super_admin' ? 1 : 0, isAdmin ? 1 : 0, isAdmin ? 1 : 0, canManage]
        );
      }
    }
  }
}
