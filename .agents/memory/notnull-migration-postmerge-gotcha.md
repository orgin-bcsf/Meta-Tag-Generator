---
name: NOT NULL column migrations silently break dev + prod
description: Why adding a NOT NULL column via a merged task can leave the DB without the column and throw "column does not exist"
---

Adding a `NOT NULL` column with no default to an existing table (esp. one with
rows) makes `drizzle-kit push` prompt an interactive "data-loss / do you want to
push?" confirmation. The **post-merge setup runs non-interactively (no TTY)**, so
that push *aborts* — the schema in code has the column but the **development
database never gets it**. Result: every query referencing the new column throws
`column "<col>" does not exist`, and the app looks like a code bug when it's
really a failed migration.

**Symptoms:** app was working, a security/ownership task merges (adds e.g.
`clerk_id NOT NULL`), then generate/history/etc. start returning 500 with
`_DrizzleQueryError ... column "..." does not exist` in the logs.

**Fix (dev):** apply the column directly with SQL that matches the schema
exactly, clearing/attributing existing rows first, e.g.
`DELETE FROM t;` (unattributable dev rows) then
`ALTER TABLE t ADD COLUMN <col> text NOT NULL;`. Then restart the API workflow
to clear any cached failed-query state.

**Fix (production):** DO NOT script a prod migration. Production schema is applied
only by the **Publish flow** (it diffs dev vs prod and applies the SQL). Get dev
correct, then tell the user to **re-publish**; a NOT NULL/destructive add will
show a data-loss confirmation in the Publish UI they must accept.

**Prevention:** prefer adding new columns with a safe default or as nullable +
backfill so the non-interactive post-merge push doesn't stall.
