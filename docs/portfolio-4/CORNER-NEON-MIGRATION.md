# Corner PostgreSQL migration — controlled first stage

## Confirmed starting point
The existing portfolio Neon project contains Track, EV survey, feedback and site analytics tables. Corner is separate: corner/src/store.mjs is a synchronous node:sqlite store, with schema files, direct prepared statements, FTS5 and local uploads. The Railway service currently fails the first-production Phase 2 backup-restore gate on a new volume. Its existing offsite credentials are incomplete at runtime. Copying environment variable names does not copy data.

## Implemented utility
corner/scripts/import-neon.mjs verifies a completed, local Corner backup against every manifest SHA-256, rejects sidecars, unsafe paths, corrupt SQLite, invalid foreign keys and unexpected types, reads actual tables, and creates an isolated relational landing schema corner_import_v1 in one PostgreSQL transaction. It preserves SQLite integers exactly as bigint, text, real and bytea, PKs, not-null constraints, row counts and order-independent canonical row digests. Source table/index/trigger DDL, defaults and foreign-key metadata are captured for porting. FTS5 shadow tables are derived and intentionally excluded; unknown virtual tables are rejected. No public-schema writes or overwrite operations. Existing schema causes failure; any mismatch rolls back. Raw rows are not logged.

## Operator procedure
Recover a verified original snapshot from the old Railway volume or offsite storage. Do not fabricate or reset Corner data. Keep the original backup immutable, and do not store it in Git. On a trusted local machine running Node 22+, from repository root:
    
    npm ci
    node --no-warnings corner/scripts/import-neon.mjs inspect /path/to/verified-snapshot

Review the timestamp, table counts, source media and size. A stale backup requires an explicit recovery-point decision. This inspection does not write to Neon.

Create an isolated Neon migration branch from the intended personal portfolio project. Configure its direct connection URL as CORNER_MIGRATION_DATABASE_URL in your private shell/secret manager. Do not paste credentials in chat, Git or command history. Confirm that the role can create the isolated schema, but do not give the public app access. Then:

    node --no-warnings corner/scripts/import-neon.mjs import /path/to/verified-snapshot --confirm-isolated-schema

The target connection is intentionally distinct from DATABASE_URL. The script cannot independently determine which Neon branch the supplied URL selects; the operator must verify it. Never run against production until review. Row-level verification covers imported relational data; media files are checksum-verified in the source snapshot, but not transferred.

## Remaining runtime port and release gates
1. Recover the original SQLite snapshot and media; establish expected counts/manifest freshness. If no backup exists, recover the old volume; do not bypass the production safeguard.
2. Inspect imported schema metadata and write explicit operational PostgreSQL schema migrations: constraints, indexes, foreign keys, defaults, sequence values, version/checksum metadata, grants. Use separate schema from portfolio tables. Preserve IDs, password/session hashes, access controls and timestamps.
3. Replace synchronous Store and direct SQLite APIs with an async PostgreSQL repository layer. Audit transactions, SQLite-specific JSON, dates, FTS5, PRAGMA, last_insert_rowid, conflict behavior and search ordering. Convert schema startup and feature migrations without falsifying verification history. Port all identity, stories, media metadata, engagement, settings, wishes, communications, analytics, realtime and MCP paths.
4. Preserve media paths and private access boundaries. Choose durable object storage or a size-bounded PostgreSQL bytea media design only after evaluating quotas and streaming/range requirements. Neon is not an S3 API. Preserve offsite backups independently.
5. Run full Corner regression plus real PostgreSQL integration, media/auth boundary, recovery, scheduler idempotency, cold-start, quota and deployment tests. Keep Railway volume attached until parity is verified. No production route change until backend readiness and live authentication pass.

This PR is a first-stage import and verification tool, not the operational SQLite replacement. No live database data or production routing changes.
