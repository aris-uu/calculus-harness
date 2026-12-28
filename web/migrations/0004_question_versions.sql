-- Preserve the full attempt read contract for exports and student dashboards.
-- Existing rows retain their original inline item and sequence number.
CREATE TABLE question_version (
  version TEXT PRIMARY KEY,
  item TEXT NOT NULL
) WITHOUT ROWID;
ALTER TABLE attempt RENAME TO attempt_record;
ALTER TABLE attempt_record ADD COLUMN version TEXT REFERENCES question_version(version);
CREATE INDEX attempt_version ON attempt_record(version) WHERE version IS NOT NULL;

CREATE VIEW attempt AS
  SELECT a.seq,a.owner,a.id,
    CASE WHEN a.version IS NULL THEN a.body
         ELSE json_set(a.body,'$.item',json(q.item)) END AS body
  FROM attempt_record a LEFT JOIN question_version q ON q.version=a.version;

-- One statement so a failed capacity check rolls back all new versions too.
CREATE VIEW incoming_attempt AS SELECT owner,id,body,version FROM attempt_record;
CREATE TRIGGER store_attempt INSTEAD OF INSERT ON incoming_attempt
WHEN NOT EXISTS (SELECT 1 FROM attempt_record WHERE owner=NEW.owner AND id=NEW.id)
BEGIN
  INSERT OR IGNORE INTO question_version(version,item) VALUES(NEW.version,NEW.body->'item');
  INSERT INTO attempt_record(owner,id,body,version)
    VALUES(NEW.owner,NEW.id,json_remove(NEW.body,'$.item'),NEW.version);
END;

CREATE TRIGGER forget_version AFTER DELETE ON attempt_record
WHEN OLD.version IS NOT NULL
BEGIN
  DELETE FROM question_version WHERE version=OLD.version
    AND NOT EXISTS (SELECT 1 FROM attempt_record WHERE version=OLD.version);
END;
