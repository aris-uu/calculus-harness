# Student storage and content releases

## Admin and export readers

Select from the D1 view `attempt(seq, owner, id, body)` to read the complete original attempt. The body still includes `item`, even when the live question has been edited. Use the existing owner and sequence index for paging.

```sql
SELECT seq, body FROM attempt
WHERE owner = ? AND seq > ?
ORDER BY seq LIMIT 40;
```

For aggregate queries that do not need the original question, read `attempt_record` directly. Its body contains learner responses and metadata. Rows predating migration 0004 also have the original inline item. New rows reference `question_version` by the SHA-256 digest of the serialized item. The Worker computes this digest. The incoming_attempt trigger handles duplicate attempts and stores each distinct item once. Deleting the final reference removes that version.

The local per-person SQLite files also expose `attempt(id, body)` as a view after the first save with the new code. The diagnostic tables and JSON download format are unchanged.

## Rollout

Apply [migration 0004](../web/migrations/0004_question_versions.sql) and [migration 0005](../web/migrations/0005_practice_rate.sql) with the matching Worker release. The previous Worker writes directly to the old attempt table, so during the migration-to-deploy interval uploads can receive a retryable error. Roll forward with the matching Worker. A rollback to the old writer alone will break practice uploads. Existing attempt IDs and sequence numbers stay intact. The migration avoids rewriting historical student data.

## Device state

IndexedDB schema 2 retains inline v1 entries and stores new variants once per person, question and variant index, appending a new version when content changes. Clearing a person on the device removes the items, cursor, checkpoints, entries and drafts together. A complete read of local history is still required for review screens.

A successful pull commits rows and its cursor together. The first pull on a fresh device starts at zero. Signed-in students have no lifetime practice limit. Each account starts with 240 slots shared by its devices. One slot refills each second up to 240. Only newly inserted attempts consume slots. Server time controls the allowance. A batch that exceeds the allowance rolls back and receives HTTP 429 with a 40-second retry delay, enough to refill one maximum-size batch. The client keeps the batch pending, persists the deadline per account and retries automatically. Profiles, drafts and classroom summaries continue syncing.

Anonymous practice retains the 20,000-attempt limit. A capacity conflict warns the learner and pauses anonymous uploads for 24 hours. Signed-in exports have no cap.

The learner saves a replay checkpoint when crossing each 128-attempt boundary. It verifies the ordered prefix of immutable attempt IDs, graph, diagnostic state and timezone before reuse. Increment the version in the stamp function in [model.ts](../web/src/learn/model.ts) when changing learning rules. A mismatch rebuilds from history.

## Diagnostic uploads and content

The first save of a run in a tab sends a complete session. Later saves send new events and speed answers with a digest of the acknowledged prefix. The server validates the reconstructed run before saving. Missing or divergent prefixes trigger a full retry. Full uploads also work without Web Crypto.

Keep authoring individual question and lesson files. The production build groups questions by topic, bundles lessons per language and writes content-addressed files. It compares every bundled record with its source. Unchanged bundles survive service worker updates. The editor can keep using individual files. Publish a new build for learner-facing content changes.
