-- Run only after confirming that todos.updated_at does not exist.
ALTER TABLE todos
  ADD COLUMN updated_at DATETIME NULL;

UPDATE todos
SET updated_at = created_at
WHERE updated_at IS NULL;

ALTER TABLE todos
  MODIFY updated_at DATETIME NOT NULL
  DEFAULT CURRENT_TIMESTAMP
  ON UPDATE CURRENT_TIMESTAMP;
