-- @no-fk
-- Extend roles to include 'parent', expand courses/sessions/counseling, and add reference platform tables.

CREATE TABLE users_new (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin', 'teacher', 'student', 'parent')),
  phone TEXT,
  track TEXT,
  bio TEXT,
  avatar_initials TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  email_verified INTEGER NOT NULL DEFAULT 0,
  verification_token TEXT,
  failed_login_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO users_new (
  id, name, email, password_hash, role, phone, track, bio, avatar_initials,
  is_active, email_verified, verification_token, failed_login_attempts,
  locked_until, created_at, updated_at
)
SELECT
  id, name, email, password_hash, role, phone, track, bio, avatar_initials,
  is_active, email_verified, verification_token, failed_login_attempts,
  locked_until, created_at, updated_at
FROM users;
DROP TABLE users;
ALTER TABLE users_new RENAME TO users;
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_active ON users(is_active);

CREATE TABLE announcements_new (
  id TEXT PRIMARY KEY,
  author_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  target_role TEXT NOT NULL DEFAULT 'all' CHECK (target_role IN ('all', 'admin', 'teacher', 'student', 'parent')),
  course_id TEXT REFERENCES courses(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO announcements_new (id, author_id, title, body, target_role, course_id, created_at)
SELECT id, author_id, title, body, target_role, course_id, created_at FROM announcements;
DROP TABLE announcements;
ALTER TABLE announcements_new RENAME TO announcements;
CREATE INDEX IF NOT EXISTS idx_announcements_role ON announcements(target_role);
CREATE INDEX IF NOT EXISTS idx_announcements_course ON announcements(course_id);

CREATE TABLE sessions_new (
  id TEXT PRIMARY KEY,
  batch_id TEXT REFERENCES batches(id) ON DELETE SET NULL,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  teacher_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  student_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  session_date TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  meeting_url TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'live', 'completed', 'cancelled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
INSERT INTO sessions_new (id, batch_id, course_id, title, session_date, duration_minutes, meeting_url, notes, created_at)
SELECT id, batch_id, course_id, title, session_date, duration_minutes, meeting_url, notes, created_at FROM sessions;
DROP TABLE sessions;
ALTER TABLE sessions_new RENAME TO sessions;
CREATE INDEX IF NOT EXISTS idx_sessions_batch ON sessions(batch_id);
CREATE INDEX IF NOT EXISTS idx_sessions_course ON sessions(course_id);
CREATE INDEX IF NOT EXISTS idx_sessions_teacher ON sessions(teacher_id);
CREATE INDEX IF NOT EXISTS idx_sessions_student ON sessions(student_id);
CREATE INDEX IF NOT EXISTS idx_sessions_date ON sessions(session_date);

ALTER TABLE courses ADD COLUMN level_code TEXT NOT NULL DEFAULT 'LEVEL_1';
ALTER TABLE courses ADD COLUMN audience TEXT NOT NULL DEFAULT 'students' CHECK (audience IN ('students', 'professionals'));
ALTER TABLE courses ADD COLUMN target_audience TEXT NOT NULL DEFAULT 'Students & Beginners';
ALTER TABLE courses ADD COLUMN weekly_schedule TEXT NOT NULL DEFAULT '3 Sessions / Week';
ALTER TABLE courses ADD COLUMN format_label TEXT NOT NULL DEFAULT '1-on-1 & Small Cohorts';
ALTER TABLE courses ADD COLUMN price_unit TEXT NOT NULL DEFAULT '/ mo';
ALTER TABLE courses ADD COLUMN modules_count INTEGER NOT NULL DEFAULT 42;
CREATE INDEX IF NOT EXISTS idx_courses_audience ON courses(audience);

ALTER TABLE counseling_requests ADD COLUMN student_name TEXT;
ALTER TABLE counseling_requests ADD COLUMN level_code TEXT NOT NULL DEFAULT 'LEVEL_1';
ALTER TABLE counseling_requests ADD COLUMN source TEXT NOT NULL DEFAULT 'demo' CHECK (source IN ('demo', 'admission', 'website'));

CREATE TABLE IF NOT EXISTS student_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  roll_no TEXT NOT NULL UNIQUE,
  level_label TEXT NOT NULL DEFAULT 'Level 1',
  course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
  teacher_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  current_module TEXT NOT NULL DEFAULT 'Core Foundations & Labs',
  completed_modules INTEGER NOT NULL DEFAULT 0,
  total_modules INTEGER NOT NULL DEFAULT 42,
  focus_topics TEXT NOT NULL DEFAULT '',
  practice_tasks TEXT NOT NULL DEFAULT '',
  home_support_tip TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_student_profiles_teacher ON student_profiles(teacher_id);
CREATE INDEX IF NOT EXISTS idx_student_profiles_roll ON student_profiles(roll_no);

CREATE TABLE IF NOT EXISTS parent_students (
  id TEXT PRIMARY KEY,
  parent_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  relationship TEXT NOT NULL DEFAULT 'Guardian',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(parent_id, student_id)
);
CREATE INDEX IF NOT EXISTS idx_parent_students_parent ON parent_students(parent_id);
CREATE INDEX IF NOT EXISTS idx_parent_students_student ON parent_students(student_id);

CREATE TABLE IF NOT EXISTS course_registrations (
  id TEXT PRIMARY KEY,
  parent_name TEXT NOT NULL,
  student_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  program_level TEXT NOT NULL,
  course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
  batch_preference TEXT NOT NULL DEFAULT 'Weekend Morning',
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'converted')),
  notes TEXT,
  converted_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_course_registrations_status ON course_registrations(status);
CREATE INDEX IF NOT EXISTS idx_course_registrations_course ON course_registrations(course_id);

CREATE TABLE IF NOT EXISTS class_timings (
  id TEXT PRIMARY KEY,
  day_of_week TEXT NOT NULL,
  start_time TEXT NOT NULL,
  end_time TEXT NOT NULL,
  course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  teacher_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  capacity INTEGER NOT NULL DEFAULT 25,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_class_timings_course ON class_timings(course_id);
CREATE INDEX IF NOT EXISTS idx_class_timings_teacher ON class_timings(teacher_id);

CREATE TABLE IF NOT EXISTS documents (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  doc_type TEXT NOT NULL DEFAULT 'NOTE',
  visibility TEXT NOT NULL DEFAULT 'selected' CHECK (visibility IN ('public', 'enrolled', 'selected')),
  web_view_only INTEGER NOT NULL DEFAULT 1,
  course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
  file_id TEXT NOT NULL REFERENCES files(id) ON DELETE CASCADE,
  uploaded_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_documents_visibility ON documents(visibility);
CREATE INDEX IF NOT EXISTS idx_documents_uploader ON documents(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_documents_course ON documents(course_id);

CREATE TABLE IF NOT EXISTS document_recipients (
  id TEXT PRIMARY KEY,
  document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  sent_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  sent_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(document_id, student_id)
);
CREATE INDEX IF NOT EXISTS idx_doc_recipients_doc ON document_recipients(document_id);
CREATE INDEX IF NOT EXISTS idx_doc_recipients_student ON document_recipients(student_id);

CREATE TABLE IF NOT EXISTS document_views (
  id TEXT PRIMARY KEY,
  document_id TEXT NOT NULL REFERENCES documents(id) ON DELETE CASCADE,
  viewer_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  viewer_name TEXT NOT NULL,
  ip_address TEXT,
  viewed_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_doc_views_doc ON document_views(document_id);
CREATE INDEX IF NOT EXISTS idx_doc_views_viewer ON document_views(viewer_id);

CREATE TABLE IF NOT EXISTS invoices (
  id TEXT PRIMARY KEY,
  receipt_no TEXT NOT NULL UNIQUE,
  student_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id TEXT REFERENCES courses(id) ON DELETE SET NULL,
  amount_inr INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'waived', 'refunded')),
  description TEXT NOT NULL,
  due_date TEXT NOT NULL,
  paid_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_invoices_student ON invoices(student_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);

CREATE TABLE IF NOT EXISTS hero_slides (
  id TEXT PRIMARY KEY,
  pill TEXT NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL,
  image_url TEXT NOT NULL,
  primary_label TEXT NOT NULL,
  primary_link TEXT NOT NULL,
  secondary_label TEXT NOT NULL,
  secondary_link TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
