# Payload CMS

## Scripts

```bash
bun run dev:cms
bun run build:cms
bun run payload:types
```

## Environment

Copy the root `.env.cms.example` to `apps/cms/.env` and fill required values.

Public REST reads use Payload's native access control: published content is readable
without authentication, while authenticated CMS users can read all content.

Sender details for auth emails:

- `EMAIL_FROM_ADDRESS`
- `EMAIL_FROM_NAME`
- `PAYLOAD_PUBLIC_SERVER_URL` (used to generate absolute verification/reset links)

## Notes

- Uses MongoDB as primary DB.
- Uses MinIO (S3-compatible) for media storage.
- Bucket provisioning is owned by infrastructure (Compose/Taskfile), not CMS runtime.
- CMS validates bucket presence at startup and fails fast when the bucket is missing.
- No migration workflow is required in local or production runtime.
- Uses `@payloadcms/plugin-seo` for SEO metadata.
- Uses Lexical editor for long-form content.
- Uses `@payloadcms/email-nodemailer` (SMTP) for auth emails, enabled by `SMTP_HOST`, with optional `SMTP_PORT`, `SMTP_USER` and `SMTP_PASS`.
- Password-reset email is currently off: Resend was removed and the self-hosted mail server is not set up yet. Until `SMTP_HOST` is set, emails are only written to the log.
- Users collection is invite-only (first user bootstraps via admin, subsequent users created by authenticated admins). Password reset emails are sent over SMTP.

## Database Workflow

- Development:
  - `task up` or `task up:build` starts local MongoDB and MinIO.
  - `bun run dev:cms` runs the CMS locally with MongoDB adapter configuration; Turbo prebuilds shared package dependencies and starts package watchers from `turbo.json`.
- Production:
  - Start CMS directly (`bun run build:cms` and `bun run --filter @sidshub/cms start`).
  - No migration sidecar/job is required.

## Staging/Prod Release Order

1. Start CMS: `bun run build:cms` / `bun run --filter @sidshub/cms start`
2. Build/deploy web after CMS health is green.

This order is required because `apps/web` fetches CMS globals at build time and should fail fast when CMS is unhealthy.

## Troubleshooting

If you see errors like `Cannot find module './vendor-chunks/date-fns.js'` while running CMS dev:

- Cause: stale or incomplete Next.js dev artifacts in `apps/cms/.next`.
- Resolution: run the CMS dev script again (`bun run dev:cms`), which now clears `.next` before starting.

If you see S3 errors like `NoSuchBucket` for media files:

- Cause: local MinIO bucket has not been created yet.
- Resolution: run `task up` or `task up:build` so Taskfile provisions the bucket via `minio-init`.

## Media Uploads

- Media uploads use Payload's default upload UI.
- `Paste URL` is configured to fetch server-side only for approved domains via `upload.pasteURL.allowList` in the shared `Media` collection config.
- Imported files are stored in your own media collection and S3 bucket. Remote source URLs are not used for rendering.

## Media Cleanup

No media cleanup command is currently included in the CMS package. Do not configure a Dokploy scheduler for `cleanup:media` until an actual cleanup script and package entry are added.

If `bun run dev:cms` fails with a database preflight error:

- Cause: `DATABASE_URI` is missing or not a MongoDB URI.
- Resolution:
  - update `apps/cms/.env`
  - ensure `DATABASE_URI` uses `mongodb://` or `mongodb+srv://`
  - restart `bun run dev:cms`
