# Personal portfolio — Railway account migration runbook

## Account and capacity gate

Use a Railway account entitled to the selected plan and verify its available credits in the account dashboard. Trial credit is temporary; do not depend on repeated trial accounts. Verify GitHub access and outbound networking to the existing Neon database, Resend and offsite backup storage. A limited trial can block egress. Current published trial volume limit is 500 MB; actual available bytes must be measured, including filesystem overhead.

## Single service settings

- Project: vamsi-portfolio; service: portfolio-backend
- Source: vamsimarripudi/vamsi-portfolio; deployment branch: migration/railway-account-cutover until accepted, then master after merge
- Root: /; Dockerfile: Dockerfile.unified (RAILWAY_DOCKERFILE_PATH=Dockerfile.unified where required)
- One replica; on-failure restart, maximum 10 retries; port 4141; healthcheck /corner/api/health, 120 seconds
- Mount persistent storage at /data before starting the service; verify actual mount and free space. No additional database service.
- Configure settings through the Railway dashboard/API for a new service; the legacy railway.unified.json file is not a new-service configuration dependency.

## Safe initial settings

NODE_ENV=production
HOST=0.0.0.0
PORT=4141
DATA_DIR=/data
CORNER_BASE_PATH=/corner
SITE_URL=https://vamsimarripudi.me/corner
TRUST_PROXY=1
DEMO_CONTENT=0
UNIFIED_PORTFOLIO_API=0
UNIFIED_BACKEND_CUTOVER_VERIFIED=0
PORTFOLIO_DAILY_MAINTENANCE=0
CORNER_BACKUP_ENABLED=0

Do not expose the canary to production traffic. Retain the actual service's owner/authentication settings and use synthetic data until recovery is verified. Configure production secrets securely in the destination dashboard; never paste values into a chat or GitHub.

From the previous Corner service: ADMIN_EMAIL, ADMIN_PASSWORD_HASH, SESSION_SECRET, CORNER_BACKUP_S3_ENDPOINT, CORNER_BACKUP_S3_BUCKET, CORNER_BACKUP_S3_REGION, CORNER_BACKUP_S3_URL_STYLE, CORNER_BACKUP_S3_ACCESS_KEY_ID, CORNER_BACKUP_S3_SECRET_ACCESS_KEY, and the actual mail, webhook, AI and feature-flag settings. Do not assume a backup exists or that it is fresh. Recover the manifest from the existing offsite storage; the old Railway volume must remain intact.

From the existing Vercel production environment: DATABASE_URL (Track's existing Neon DB, not any other project), TRACK_SESSION_SECRET, TRACK_OWNER_EMAIL, RESEND_API_KEY, CONTACT_FROM_EMAIL, CRON_SECRET, and the actual optional analytics settings (GA4_PROPERTY_ID, GA4_SERVICE_ACCOUNT_JSON, WEBSITE_ANALYTICS_SECRET if configured). Preserve secret values and separate session keys to maintain authentication compatibility. Do not create replacement records or merge the existing databases.

## Restore gate

In the new service shell, after verifying /data is a real persistent volume and configuring backup credentials, run from /srv/portfolio:

    su -s /bin/sh node -c 'node corner/scripts/migrate-restore.mjs inspect'

This reads the complete manifest and remote file sizes, selects the newest completed snapshot, and reports createdAt, snapshotBytes, freeBytes, requiredFreeBytes and fits. It does not verify checksums or modify local data. A copy-on-restore requires staging and live copies plus 64 MiB headroom. Review age and expected recovery point; stop if missing, stale beyond acceptable recovery, or fits=false. No silently dropping media or private files. If a snapshot does not fit the trial volume, choose an entitled plan with adequate storage or a separately designed migration; do not proceed.

Then use the specific approved snapshot prefix:

    su -s /bin/sh node -c 'node corner/scripts/migrate-restore.mjs pull backups/ACTUAL-TIMESTAMP/'

The pull repeats the capacity gate, verifies each SHA-256 and prepares restore-pending. Restart only the new service: the boot hook restores once and validates SQLite integrity. Verify database records, media hashes, private media access and owner/member sign-in. Retain the backup outside Railway. Do not treat a healthy empty service as restored.

## Production cutover

1. Verify the exact commit CI including Docker and restore tests. Check actual service resource usage and outbound connectivity.
2. Confirm all existing routes, sessions, Neon, feedback, EV, analytics, contact and Corner parity with synthetic or explicitly authorized tests; no duplicate real notification sends.
3. Enable UNIFIED_PORTFOLIO_API=1 only after its configuration is present. Enable UNIFIED_BACKEND_CUTOVER_VERIFIED=1 only after actual DB/route readiness evidence. Verify /api/unified/ready and /corner/api/health.
4. Generate the candidate without writing the current production configuration:

    node scripts/render-unified-vercel-cutover.mjs https://ACTUAL-SERVICE.up.railway.app > vercel.candidate.json

   Both /corner rewrites and /api/:path* must point to the new origin; preserve headers, redirects and existing cron by default. Confirm Vercel routing precedence and session cookies on a preview before applying production config in a separate PR.
5. Verify public domain, auth-boundary checks and media. Configure and verify offsite backups using the approved credentials and retention. Do not enable duplicate daily maintenance schedulers: retire Vercel cron only after verifying equivalent Railway scheduling and idempotency.
6. Keep old volume, backup objects, Vercel functions and rollback config intact until full parity is confirmed. Monitor credit expiry and disk usage; do not rely on trial volumes for the only copy of live data.

This is preparation, not a verified deployment or guarantee of free permanent hosting.