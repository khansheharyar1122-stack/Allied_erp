# Firebase Setup (new school)

This app uses **Firebase Authentication**, **Cloud Firestore** and **Cloud Storage**, accessed from
the browser (client SDK) and from Next.js API routes (Admin SDK). The cleaned project contains **no
Firebase project connection**: every value comes from environment variables you set below.

> Never reuse the previous school's Firebase project. Create a brand-new one.

## 1. Create the Firebase project

1. Sign in at <https://console.firebase.google.com> with the Google account that should own the
   new school's data (create a Google account first if needed).
2. **Add project** → enter a name (e.g. `newschool-sms`) → note the generated **Project ID**.
3. Google Analytics is optional (the app only uses it if `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` is set).
4. Pricing plan: Cloud Storage for new projects requires the **Blaze (pay-as-you-go)** plan.
   Upgrade under ⚙ → *Usage and billing* and set a budget alert.

## 2. Enable Authentication

1. *Build → Authentication → Get started*.
2. *Sign-in method* → enable **Email/Password** (the only provider the app uses).
3. *Settings → Authorized domains*: `localhost` is there by default. After deploying, add your
   Vercel domain (e.g. `your-app.vercel.app`) and later your custom domain.

## 3. Create Cloud Firestore

1. *Build → Firestore Database → Create database*.
2. Choose **Production mode** (the repo's `firestore.rules` will be deployed over it).
3. Pick a location close to the school (e.g. `asia-south1` for Pakistan/India). This cannot be
   changed later.

## 4. Enable Cloud Storage

1. *Build → Storage → Get started* → production mode → same region as Firestore.
2. Note the bucket name shown at the top (usually `<project-id>.firebasestorage.app`).

## 5. Register the web app (client config)

1. ⚙ *Project settings → General → Your apps → Web (`</>`)* → nickname e.g. `school-web`.
   Hosting is **not** needed (the app is hosted on Vercel).
2. Copy the `firebaseConfig` values. They map to:

| firebaseConfig field | Environment variable |
|---|---|
| `apiKey` | `NEXT_PUBLIC_FIREBASE_API_KEY` |
| `authDomain` | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` |
| `projectId` | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` |
| `storageBucket` | `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` |
| `messagingSenderId` | `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` |
| `appId` | `NEXT_PUBLIC_FIREBASE_APP_ID` |
| `measurementId` (optional) | `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` |

These are public by design; security is enforced by Auth + the rules files.

## 6. Create the Admin SDK service account (server secrets)

1. ⚙ *Project settings → Service accounts → Firebase Admin SDK → Generate new private key*.
2. A JSON file downloads. From it copy:
   - `project_id` → `FIREBASE_PROJECT_ID`
   - `client_email` → `FIREBASE_CLIENT_EMAIL`
   - `private_key` → `FIREBASE_PRIVATE_KEY` (keep the `\n` sequences exactly as in the JSON, wrap in double quotes)
3. **Do not put the JSON file in the project folder.** After copying the values, store it in a
   password manager or delete it. `.gitignore` blocks `*adminsdk*.json`, but don't rely on that.

## 7. Configure environment variables (local)

```powershell
Copy-Item .env.example .env.local
```

Fill in `.env.local`:

| Variable | Required | Where it comes from |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_*` (6) | Yes | Step 5 |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Yes | Step 6 |
| `JWT_SECRET` | Yes | Random, ≥ 32 chars (see below) |
| `SCHOOL_REGISTRATION_SECRET` | Yes, for the first school | Random, ≥ 16 chars; remove after registering |
| `CRON_SECRET` | Yes on Vercel | Random; protects `/api/cron/lesson-plan-notifications` |
| `NEXT_PUBLIC_APP_URL` | Yes in production (unless on Vercel) | Your public `https://` URL |
| `RESEND_API_KEY` + `EMAIL_FROM` **or** `SMTP_*` | Recommended | Password reset / account e-mails |
| `FIREBASE_STORAGE_BUCKET` | Optional | Only if the bucket isn't the default |
| `ANTHROPIC_API_KEY` | Optional | Reads timetable photos/PDFs on import |
| `ADMIN_MFA_ENABLED`, `ADMIN_REAUTH_MAX_AGE_MINUTES`, `CSRF_TRUSTED_ORIGINS`, `SECURITY_LOG_SALT` | Optional | Security options |

Generate random secrets (PowerShell):

```powershell
[Convert]::ToBase64String((1..48 | ForEach-Object { Get-Random -Maximum 256 }))
```

`.env.example` documents every variable in detail.

## 8. Deploy security rules and indexes

Install the Firebase CLI once and sign in:

```powershell
npm install -g firebase-tools
```

```powershell
firebase login
```

Point the repo at the new project (replaces the placeholder in `.firebaserc`):

```powershell
firebase use --add
```

Choose the new project and give it the alias `default`. Then deploy:

```powershell
firebase deploy --only firestore:rules,firestore:indexes,storage
```

Composite indexes take a few minutes to build (watch *Firestore → Indexes*). Until they finish the
app logs `FIRESTORE_INDEX_MISSING` and uses slower fallback reads.

## 9. Verify the connection

1. `npm run dev` → open <http://localhost:3000>.
2. Open `/register-institution-x7k2p`, enter the new school's name, admin name, admin e-mail, a
   password and the `SCHOOL_REGISTRATION_SECRET`. This creates the school, its settings and the
   first ADMIN account in the new project.
3. In the Firebase console confirm: *Authentication → Users* shows the admin; *Firestore* shows
   `schools`, `settings` and `users` documents.
4. Sign in at `/login` as that admin. Go to **Admin → Settings** and enter the new school's
   address, phone, e-mail, principal name and campus — these print on fee vouchers and report cards.
5. Upload a student photo or document to confirm Storage works.
6. Remove `SCHOOL_REGISTRATION_SECRET` from the environment once the school exists (each value can
   register only one institution).

Optional, with Java installed: `npm run test:rules` runs the rules tests against the local emulator
(it uses a `demo-*` project id and never contacts a real project).
