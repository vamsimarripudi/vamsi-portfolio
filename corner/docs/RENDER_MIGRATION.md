# Moving Corner from Railway to Render

Goal: run the `corner-web` service on Render with the same data, then point
`vamsimarripudi.me/corner` at it. Railway keeps running until Render is verified,
so the switch can be undone by changing one Vercel rewrite back.

The Render service is defined in [`render.yaml`](../../render.yaml) at the repo root:
one Docker web service from `corner/Dockerfile`, a 10 GB disk at `/data`, a single
instance, health check `/corner/api/health`, region Singapore, auto-deploy off.

## What it costs and why

Corner keeps SQLite and media on a disk. On Render, disks need a paid instance
type (Starter or above) and limit the service to one instance. The free type
sleeps and has no disk, so it would lose data. Do not raise the instance count.

## 1. Create the service

1. Render Dashboard → **New → Blueprint** → pick `vamsimarripudi/vamsi-portfolio`, branch `master`.
2. Render reads `render.yaml` and asks for every `sync: false` variable. Copy each
   value from Railway (`corner-web` → Variables). Most important:
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET` — the same values keep
     owner and member sign-ins and signed visitor cookies valid.
   - All `CORNER_BACKUP_S3_*` values — the migration downloads from this bucket.
   - Every feature flag (`CORNER_V3_*`, `CORNER_COMMAND_AI`, …) with its current value.
3. Create. The first deploy starts with an empty disk; that is expected.
4. Check `https://<service>.onrender.com/corner/api/health` returns 200.

## 2. Copy the data

1. On Railway, take a fresh verified backup right before the move
   (Railway → `corner-web` → shell):
   ```sh
   npm run backup:offsite
   ```
   Wait for `corner.backup.verified` in the output. From now on avoid publishing
   on the old site, or repeat this step just before step 3.
2. On Render, open the service **Shell** and pull that snapshot onto the disk:
   ```sh
   su -s /bin/sh node -c 'npm run migrate:pull'
   ```
   It downloads the newest complete snapshot into `/data/restore-pending` and checks
   every file's SHA-256 against the snapshot manifest. To pick a specific one:
   `su -s /bin/sh node -c 'node scripts/migrate-restore.mjs pull backups/<stamp>/'`.
3. **Manual Deploy → Restart service.** Before the server starts, the container runs
   `scripts/migrate-restore.mjs boot`, which restores the pending snapshot and renames
   the folder to `/data/restore-done-<time>` so it never restores twice. The logs show
   `corner.migrate.restored`.

## 3. Check Render before switching

On `https://<service>.onrender.com/corner/`:

- Home, a post, a category and `/corner/stories` show the real content.
- Images and videos load from `/corner/media/…`.
- Owner sign-in at `/corner/admin` works and the Studio shows your posts.
- `/corner/api/v1/ready` reports storage ready.

## 4. Switch traffic

In the repo's root `vercel.json`, change both Corner rewrites from
`https://corner-web-production-2600.up.railway.app/corner…` to the Render URL
(`https://<service>.onrender.com/corner` and `…/corner/:path*`). Deploy to Vercel,
then repeat the checks on `https://vamsimarripudi.me/corner`.

To undo: put the Railway URLs back in `vercel.json`.

## 5. After a few quiet days

- Turn on auto-deploy for the Render service.
- Optionally set `CORNER_CLIENT_RENDER=1` (see [CLIENT_RENDERING.md](CLIENT_RENDERING.md)).
- Point the GitHub workflows that call the Railway URL at Render, then stop the
  Railway service. Keep its last backup in the bucket until you are sure.
- The `/data/restore-done-*` folder can be deleted once you are happy with the move.

## The boot restore step

`corner/Dockerfile` (and `Dockerfile.unified`) now start with
`node scripts/migrate-restore.mjs boot && node src/server.mjs`. With no
`/data/restore-pending/manifest.json` it does nothing, so normal deploys are
unaffected on both Railway and Render. If a pending restore fails, the container
stops instead of serving an empty site; delete `/data/restore-pending` and pull again.
