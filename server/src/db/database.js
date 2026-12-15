import { DatabaseSync } from 'node:sqlite';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, '../../ips.db');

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
    role TEXT NOT NULL CHECK(role IN ('parent','teacher','administrator')),
    name_en TEXT NOT NULL,
    name_ar TEXT,
    subtitle TEXT,
    class_id TEXT,
    avatar_initial TEXT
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
    class_id TEXT NOT NULL,
    class_name TEXT NOT NULL,
    parent_id TEXT NOT NULL,
    guardian TEXT,
    mobile TEXT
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

  await run(`CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    target TEXT NOT NULL,
    created_at TEXT NOT NULL
  )`);

  // Seed initial production-ready accounts if empty
  const existing = await get('SELECT COUNT(*) as count FROM users');
  if (existing.count === 0) {
    const adminHash = await bcrypt.hash('admin123', 10);
    const teachHash = await bcrypt.hash('teach123', 10);
    const parentHash = await bcrypt.hash('parent123', 10);

    await run(
      `INSERT INTO users (id, username, password_hash, role, name_en, subtitle, class_id, avatar_initial) VALUES
       ('admin1', 'admin', ?, 'administrator', 'Dr. Fawzia Shakir', 'Administrator · Principal', NULL, 'D'),
       ('teacher1', 'asma', ?, 'teacher', 'Ms. Asma Ali Khaja', 'Teacher · Grade 12 - Topaz 12 (T12)', 'T12', 'A'),
       ('parent1', 'parent1', ?, 'parent', 'Mr. Hamdan Al Harthi', 'Parent · Salim · Layla', NULL, 'H')`,
      [adminHash, teachHash, parentHash]
    );

    await run(`INSERT INTO classes (id, name, teacher, scholars, attendance) VALUES
      ('T12', 'Grade 12 - Topaz 12 (T12)', 'Ms. Asma Ali Khaja', 10, 94),
      ('R10', 'Grade 10 - Ruby 10 (R10)', 'Mr. Khamis Al Abri', 3, 92),
      ('E7', 'Grade 7 - Emerald 7 (E7)', 'Ms. Buthaina Al Shamsi', 3, 94),
      ('C4', 'Grade 4 - Coral 4 (C4)', 'Mr. Hilal Al Wahaibi', 3, 93),
      ('P2', 'Grade 2 - Pearl 2 (P2)', 'Ms. Moza Al Hajri', 3, 92)`);

    await run(`INSERT INTO students (id, name, class_id, class_name, parent_id, guardian, mobile) VALUES
      ('s1', 'Salim Al Harthi', 'T12', 'Grade 12 - Topaz 12 (T12)', 'parent1', 'Mr. Hamdan Al Harthi', '+968 9000 0001'),
      ('s2', 'Layla Al Harthi', 'E7', 'Grade 7 - Emerald 7 (E7)', 'parent1', 'Mr. Hamdan Al Harthi', '+968 9000 0001')`);

    await run(`INSERT INTO notices (id, title, audience, body, date, author) VALUES
      ('n1', 'Term 1 report cards', 'Everyone', 'Term 1 report cards are now available for review.', '13 Dec 2026', 'Dr. Fawzia Shakir'),
      ('n2', 'Moderation sheets', 'Teachers', 'Please submit all Term 1 moderation sheets by Thursday 17 December.', '11 Dec 2026', 'Dr. Fawzia Shakir')`);

    await run(`INSERT INTO gate_passes (id, code, student_name, class_name, reason, requested_by, time, status) VALUES
      ('gp1', 'GP-1043', 'Salim Al Harthi', 'Grade 12 - Topaz 12 (T12)', 'Medical appointment', 'Mr. Hamdan Al Harthi', '11:30 AM', 'Pending')`);

    await run(`INSERT INTO homework (id, subject, title, class_name, due, status, author) VALUES
      ('hw1', 'Mathematics', 'Practice set 6, questions 1-15', 'Grade 12 - Topaz 12 (T12)', '17 Dec 2026', 'Open', 'Ms. Asma Ali Khaja'),
      ('hw2', 'Chemistry', 'Balance the ten given equations', 'Grade 12 - Topaz 12 (T12)', '18 Dec 2026', 'Open', 'Ms. Asma Ali Khaja')`);

    await run(`INSERT INTO invoices (id, family, parent_id, amount, due, status) VALUES
      ('inv1', 'Al Harthi Family (Salim & Layla)', 'parent1', 'OMR 870.000', '30 Dec 2026', 'Unpaid')`);
  }
}
