# Vercel Deployment

The project has no `.vercel` folder and no link to the previous school's Vercel project. Create a new one.

## 1. Create the project

1. Sign in at <https://vercel.com> (use "Continue with GitHub" so Vercel can see your repositories).
2. **Add New… → Project** → **Import** the new GitHub repository from `GITHUB-SETUP.md`.
   If it isn't listed, choose *Adjust GitHub App Permissions* and grant access to that repository.

## 2. Build settings

Vercel detects Next.js automatically. Keep the defaults:

| Setting | Value |
|---|---|
| Framework Preset | Next.js |
| Root Directory | `./` (the folder with `package.json`) |
| Install Command | `npm install` (default) — `npm ci` also works |
| Build Command | `npm run build` (default) |
| Output Directory | default (`.next`) |
| Node.js Version | 22.x (*Settings → General*; CI uses Node 22) |

`npm install` runs `patch-package` automatically (postinstall), which applies `patches/jwks-rsa+4.1.0.patch`.

## 3. Environment variables

Before the first deploy, open **Environment Variables** on the import screen (or later in
*Settings → Environment Variables*) and add, for **Production** (and Preview if you use it):

| Variable | Notes |
|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `NEXT_PUBLIC_FIREBASE_APP_ID` | **Required.** The build fails on purpose if any is missing. |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | **Required.** Paste the private key including `-----BEGIN…` / `…END PRIVATE KEY-----\n`. |
| `JWT_SECRET` | **Required**, ≥ 32 random characters. |
| `CRON_SECRET` | **Required** for the daily lesson-plan notification cron (`vercel.json`). |
| `SCHOOL_REGISTRATION_SECRET` | Needed only until the first school is registered; then delete it. |
| `NEXT_PUBLIC_APP_URL` | Your final `https://` URL (optional on Vercel, required once you use a custom domain so reset links use it). |
| `RESEND_API_KEY` + `EMAIL_FROM`, or `SMTP_HOST`/`SMTP_PORT`/`SMTP_SECURE`/`SMTP_USER`/`SMTP_PASS` | E-mail delivery for password resets. |
| Optional | `FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID`, `NEXT_PUBLIC_FIREBASE_APP_CHECK_KEY`, `ANTHROPIC_API_KEY`, `ADMIN_MFA_ENABLED`, `ADMIN_REAUTH_MAX_AGE_MINUTES`, `CSRF_TRUSTED_ORIGINS`, `SECURITY_LOG_SALT` |

Do **not** set `NODE_ENV` (Vercel sets it). Mark secrets as *Sensitive*. `NEXT_PUBLIC_*` values are
baked in at build time: after changing one, **redeploy**.

## 4. Deploy

Click **Deploy**. Later pushes to `main` deploy automatically; other branches get preview URLs.

## 5. Verify the production deployment

1. Open the `*.vercel.app` URL → the login page loads with the school logo.
2. Firebase console → *Authentication → Settings → Authorized domains* → add the `*.vercel.app` domain.
3. Register the school once at `/register-institution-x7k2p` (see `FIREBASE-SETUP.md` §9), then remove
   `SCHOOL_REGISTRATION_SECRET` from Vercel and redeploy.
4. Sign in as admin, fill **Admin → Settings** (address, phone, e-mail, principal), create a class,
   a teacher and a student, print a fee voucher, upload a photo.
5. Trigger "Forgot password" for a test account to confirm e-mail delivery.
6. *Vercel → Project → Settings → Cron Jobs* shows `/api/cron/lesson-plan-notifications` (daily 14:00 UTC).
7. *Vercel → Logs*: no `Critical: Firebase … not configured` or `FIRESTORE_INDEX_MISSING` errors.

## 6. Custom domain (later)

1. *Settings → Domains → Add* → e.g. `portal.newschool.edu.pk`.
2. Create the DNS record Vercel shows (usually a `CNAME` to `cname.vercel-dns.com`, or an `A` record for an apex domain) at your domain registrar. HTTPS is issued automatically.
3. Set `NEXT_PUBLIC_APP_URL=https://portal.newschool.edu.pk` and redeploy.
4. Add the domain to Firebase *Authorized domains*.
5. If e-mail uses Resend, verify the domain in Resend and update `EMAIL_FROM`.
