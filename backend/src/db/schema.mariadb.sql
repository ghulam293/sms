-- IPS Oman School Management Portal — MariaDB Schema
CREATE DATABASE IF NOT EXISTS ips_sms CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ips_sms;

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL,
  name_en VARCHAR(150) NOT NULL,
  name_ar VARCHAR(150),
  email VARCHAR(150),
  mobile VARCHAR(50),
  employee_id VARCHAR(50),
  subtitle VARCHAR(200),
  class_id VARCHAR(50),
  department VARCHAR(100),
  status VARCHAR(30) NOT NULL DEFAULT 'Active',
  avatar_initial VARCHAR(5),
  last_login VARCHAR(64),
  created_at VARCHAR(64) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS role_permissions (
  role VARCHAR(50) NOT NULL,
  module VARCHAR(80) NOT NULL,
  can_view TINYINT(1) DEFAULT 0,
  can_create TINYINT(1) DEFAULT 0,
  can_edit TINYINT(1) DEFAULT 0,
  can_delete TINYINT(1) DEFAULT 0,
  can_approve TINYINT(1) DEFAULT 0,
  can_export TINYINT(1) DEFAULT 0,
  can_manage TINYINT(1) DEFAULT 0,
  PRIMARY KEY (role, module)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS classes (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  teacher VARCHAR(150) NOT NULL,
  scholars INT NOT NULL,
  attendance INT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS students (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  name_ar VARCHAR(150),
  class_id VARCHAR(50) NOT NULL,
  class_name VARCHAR(150) NOT NULL,
  parent_id VARCHAR(64) NOT NULL,
  guardian VARCHAR(150),
  mobile VARCHAR(50),
  status VARCHAR(30) DEFAULT 'Active'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS attendance (
  id INT AUTO_INCREMENT PRIMARY KEY,
  date VARCHAR(32) NOT NULL,
  class_id VARCHAR(50) NOT NULL,
  lesson INT NOT NULL,
  student_id VARCHAR(64) NOT NULL,
  status ENUM('P','L','A','E') NOT NULL,
  registered_by VARCHAR(150) NOT NULL,
  UNIQUE KEY uniq_att (date, class_id, lesson, student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS gate_passes (
  id VARCHAR(64) PRIMARY KEY,
  code VARCHAR(32) NOT NULL,
  student_name VARCHAR(150) NOT NULL,
  class_name VARCHAR(150) NOT NULL,
  reason VARCHAR(255) NOT NULL,
  requested_by VARCHAR(150) NOT NULL,
  time VARCHAR(32) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Pending'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS marks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  class_id VARCHAR(50) NOT NULL,
  subject VARCHAR(100) NOT NULL,
  assessment VARCHAR(100) NOT NULL,
  student_id VARCHAR(64) NOT NULL,
  score INT NOT NULL,
  entered_by VARCHAR(150) NOT NULL,
  updated_at VARCHAR(64) NOT NULL,
  UNIQUE KEY uniq_mark (class_id, subject, assessment, student_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS homework (
  id VARCHAR(64) PRIMARY KEY,
  subject VARCHAR(100) NOT NULL,
  title VARCHAR(255) NOT NULL,
  class_name VARCHAR(150) NOT NULL,
  due VARCHAR(32) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Open',
  author VARCHAR(150) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notices (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  audience VARCHAR(100) NOT NULL,
  body TEXT,
  date VARCHAR(32) NOT NULL,
  author VARCHAR(150) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS invoices (
  id VARCHAR(64) PRIMARY KEY,
  family VARCHAR(200) NOT NULL,
  parent_id VARCHAR(64) NOT NULL,
  amount VARCHAR(50) NOT NULL,
  due VARCHAR(32) NOT NULL,
  status VARCHAR(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS visitors (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  purpose VARCHAR(255) NOT NULL,
  visiting VARCHAR(150) NOT NULL,
  time_in VARCHAR(32) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'Checked In'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS audit_logs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  actor VARCHAR(100) NOT NULL,
  action VARCHAR(100) NOT NULL,
  target VARCHAR(150) NOT NULL,
  created_at VARCHAR(64) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
