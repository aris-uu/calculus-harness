-- Name-only uploads live in a separate namespace, and never support reads.
CREATE TABLE practice (
  owner TEXT PRIMARY KEY,
  account TEXT UNIQUE REFERENCES user(id) ON DELETE CASCADE,
  name TEXT,
  profile TEXT,
  profile_at INTEGER NOT NULL DEFAULT 0,
  n INTEGER NOT NULL DEFAULT 0 CHECK(n <= 20000)
);
CREATE TABLE attempt (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  owner TEXT NOT NULL REFERENCES practice(owner) ON DELETE CASCADE,
  id TEXT NOT NULL,
  body TEXT NOT NULL,
  UNIQUE(owner,id)
);
CREATE INDEX attempt_page ON attempt(owner,seq);
-- Count only newly inserted rows, including concurrent uploads from other phones.
CREATE TRIGGER practice_cap AFTER INSERT ON attempt BEGIN
  UPDATE practice SET n = n + 1 WHERE owner = NEW.owner;
END;

CREATE TABLE classroom (
  code TEXT PRIMARY KEY,
  teacher TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  title TEXT NOT NULL
);
CREATE INDEX classroom_teacher ON classroom(teacher);
CREATE TABLE member (
  code TEXT NOT NULL REFERENCES classroom(code) ON DELETE CASCADE,
  student TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
  alias TEXT,
  PRIMARY KEY(code,student)
);
CREATE INDEX member_student ON member(student);
CREATE TABLE join_limit (
  student TEXT PRIMARY KEY REFERENCES user(id) ON DELETE CASCADE,
  window INTEGER NOT NULL,
  n INTEGER NOT NULL
);
-- Shared across current memberships only. No attempt ids, timestamps of answers, or drafts.
CREATE TABLE summary (
  student TEXT PRIMARY KEY REFERENCES user(id) ON DELETE CASCADE,
  week INTEGER NOT NULL,
  gaps TEXT NOT NULL,
  ready TEXT NOT NULL,
  updated INTEGER NOT NULL
);
CREATE TRIGGER forget_summary AFTER DELETE ON member
WHEN NOT EXISTS (SELECT 1 FROM member WHERE student=OLD.student)
BEGIN DELETE FROM summary WHERE student=OLD.student; END;
