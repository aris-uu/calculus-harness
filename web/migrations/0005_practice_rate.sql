-- Replace only the capped counter. Rebuilding the parent table would cascade
-- to student attempts. Keep lifetime totals available for dashboard readers.
DROP TRIGGER practice_cap;
ALTER TABLE practice RENAME COLUMN n TO old_count;
ALTER TABLE practice ADD COLUMN n INTEGER NOT NULL DEFAULT 0;
UPDATE practice SET n=old_count;
ALTER TABLE practice DROP COLUMN old_count;
ALTER TABLE practice ADD COLUMN refill_at INTEGER NOT NULL DEFAULT 0;

-- Each new signed-in attempt spends one second of a 240-second allowance.
-- Duplicates never reach this trigger. ABORT rolls back the entire batch,
-- including new question versions and quota consumed by earlier rows.
CREATE TRIGGER practice_count AFTER INSERT ON attempt_record BEGIN
  UPDATE practice SET n=n+1,
    refill_at=CASE WHEN account IS NULL THEN 0 ELSE max(refill_at,unixepoch())+1 END
    WHERE owner=NEW.owner;
  SELECT CASE
    WHEN account IS NULL AND n>20000 THEN RAISE(ABORT,'anonymous practice full')
    WHEN account IS NOT NULL AND refill_at>unixepoch()+240 THEN RAISE(ABORT,'practice rate exceeded')
  END FROM practice WHERE owner=NEW.owner;
END;
