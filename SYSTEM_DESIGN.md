# System Design Write-Up

## Complaint History Model

The core design decision is that a complaint's status is **never overwritten in
place** — every transition is appended to a separate `complaint_status_history`
table (`complaintId`, `fromStatus`, `toStatus`, `actorId`, `note`, `createdAt`).
The `complaints` table itself only stores the *current* `status`, `priority`, and
a denormalized `resolvedAt` timestamp for fast filtering. This gives us:

- **A complete, tamper-evident audit trail.** Because history rows are only ever
  inserted (never updated or deleted), the sequence of who-did-what-when survives
  regardless of how many times a complaint changes hands between admins.
- **Cheap "current state" reads.** The admin list view and dashboard aggregates
  (`groupBy` on `status`/`category`) query the `complaints` table directly without
  needing to reduce over history rows, keeping the hot paths fast.
- **Cheap "full history" reads.** A complaint detail view eager-loads
  `history` ordered by `createdAt` with the acting user embedded, so the whole
  timeline renders in one query.

Creation itself is modeled as the first history entry (`fromStatus: null`,
`toStatus: OPEN`), so "raised" and "status changed" are the same event type rather
than two different concepts the UI has to special-case. Every subsequent
transition — priority changes are exempt from history since they aren't part of
the lifecycle, only status is — inserts atomically alongside the `complaints`
update. Once `status` reaches `RESOLVED`, the API rejects further status
transitions with a 400, enforcing "resolved closes the complaint" as a hard
invariant at the controller layer rather than trusting the client.

## Overdue Detection

Overdue is **never stored as a column** — it's computed on every read from
`(now - createdAt) > thresholdDays` for any complaint whose status isn't
`RESOLVED`. This sidesteps the classic staleness bug where a stored `isOverdue`
flag drifts out of sync unless a cron job sweeps the table on a schedule. Because
the check is a pure function of data already in hand, it's always correct at the
instant it's read, whether that's one second or one year after the threshold
changed.

The threshold itself lives in a singleton `settings` row rather than an
environment variable, specifically so an admin can tune it at runtime via
`PATCH /settings` without a redeploy. Every dashboard and complaint-list read
picks up the new threshold immediately — demonstrated during testing where
raising the threshold from 3 to 7 days took an overdue complaint's count from 1
to 0 without touching a single complaint record. In the admin complaint list,
results are fetched in the requested filter/sort order and then re-sorted so
`isOverdue: true` rows float to the top, satisfying the "overdue surfaces first"
requirement without a database-side boolean to index on.

## Photo Handling

Photos are optional and attached via `multipart/form-data` using Multer with
disk storage. Each upload is validated against an image-MIME allowlist (JPEG,
PNG, WEBP, GIF) and a 5MB size cap before it touches disk; filenames are
regenerated (`timestamp-random.ext`) rather than trusting the client's original
filename, avoiding path traversal and collisions. The complaint record stores
only a relative `/uploads/<file>` path, and Express serves that directory
statically — the frontend prefixes it with the API's base URL when rendering.
This keeps the photo pipeline swappable: for a scaled deployment, the same
relative-path contract lets the storage backend move to S3 or Cloudinary by
changing only the Multer storage engine, with no schema or frontend change.

## Notification Flow

Two events trigger email: a complaint's status changing, and an *important*
notice being posted. Both go through a single `emailService` built on
Nodemailer, which is intentionally **fail-open**: if SMTP credentials aren't
configured, it logs the would-be email to the console instead of throwing,
so the whole app remains usable in local/demo environments with zero email
setup. Emails are fired after the database write commits and are not awaited
by the HTTP response — the resident gets their PATCH/POST response immediately,
and a failed send is only logged, never rolled back into the transaction, since
losing an email is an acceptable failure mode but losing a status update is not.
For important notices, the admin's POST fans out one email per resident
fetched at post-time, rather than maintaining a separate subscriber list.
