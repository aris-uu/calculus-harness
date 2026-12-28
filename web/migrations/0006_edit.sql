-- Texts changed on the admin page. at: skill, problem or title they belong to ("ui" for the interface). was: the text in the content files. now: what students see.
CREATE TABLE edit (
  at TEXT NOT NULL,
  was TEXT NOT NULL,
  now TEXT NOT NULL,
  t INTEGER NOT NULL,
  PRIMARY KEY (at, was)
);
