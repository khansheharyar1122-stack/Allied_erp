# Setup Checklist — new school

Work top to bottom. Details are in `FIREBASE-SETUP.md`, `GITHUB-SETUP.md` and `VERCEL-SETUP.md`.

## 1. Completed by Claude (no action needed)

- [x] Extracted the ZIP into a separate folder; the original ZIP was not modified.
- [x] Picked the current app (`allied-school-management`, last commit `6ce525b`) as the source. Left out the
      older copies (`allied-perf`, `allied-release`, nested `Allied-management-sytem`).
- [x] Copied only the version-controlled source files. Excluded: `.env.local` (old live credentials),
      `.git` history, `.next` builds, `node_modules`, `backups/` (real school data exports), old
      fee-voucher `.docx`, emulator logs, one-off scripts that ran against the old school's data.
- [x] Removed old Firebase project references (`.firebaserc`, code fallbacks, README); all Firebase
      settings now come from environment variables.
- [x] Removed the old contact details (address, phone, e-mail, principal) from the code. Real contact
      details were only ever stored in the old Firestore, which is not included.
- [x] Kept the school name and logo, now set in one place: `src/config/school-identity.ts`.
- [x] Updated `.env.example` (added `CRON_SECRET`, `FIREBASE_STORAGE_BUCKET`) and `.gitignore`.
- [x] Ran typecheck, lint, all test suites and a production build (results: `CLEANUP-REPORT.md` §9).
- [x] Wrote the setup guides and this checklist.

## 2. Requires your account access (in this order)

1. [ ] **Old project security (do this first).** The original ZIP holds the old school's live
       service-account private key (`.env.local`) and full data backups (`backups/*.json`).
       In the OLD Firebase/Google Cloud project, delete that service-account key
       (IAM → Service accounts → Keys) if the ZIP has been shared or will be kept. Store the ZIP privately.
2. [ ] Create the new Firebase project, enable Email/Password Auth, Firestore, Storage (Blaze plan) — `FIREBASE-SETUP.md` §1–4.
3. [ ] Register the web app and generate an Admin SDK key — `FIREBASE-SETUP.md` §5–6.
4. [ ] Create `.env.local` from `.env.example` and fill it in (keep it private).
5. [ ] `firebase login`, `firebase use --add` (new project), deploy rules and indexes — `FIREBASE-SETUP.md` §8.
6. [ ] `npm install`, `npm run dev`, register the school at `/register-institution-x7k2p`, sign in,
       fill **Admin → Settings** with the new school's address/phone/e-mail/principal — `FIREBASE-SETUP.md` §9.
7. [ ] Create the private GitHub repository, `git init`, first commit, push — `GITHUB-SETUP.md`.
8. [ ] Create the Vercel project from that repository, add environment variables, deploy — `VERCEL-SETUP.md`.
9. [ ] Add the Vercel domain to Firebase *Authorized domains*.
10. [ ] Set up e-mail (Resend or SMTP) so password resets reach users.

## 3. Requires your approval / decision

- [ ] **Branding:** when ready, change the name, short code (`ASD`) and logo in
      `src/config/school-identity.ts` and replace `public/images/logo.png` and
      `public/images/allied-schools-logo.jpeg` (same file names, or update the paths in that file).
      The motto lines on the admin/student dashboards ("Better Education, Brighter Future",
      "Knowledge is light") and the dev seed motto are still the old ones.
- [ ] **Two failing tests** inherited from the original (`scripts/production-fix-phase-test.ts`,
      attendance re-save / admin override). They fail on the untouched original too. Decide whether
      the test or the attendance-lock rule is right before relying on that behaviour (see report §10).
- [ ] Whether to keep the local demo data in `src/lib/firebase/server-db.ts` (fictional users used by
      the test suites and offline dev mode; never shown when Firebase is configured).
- [ ] Every push to GitHub and every Vercel deployment — Claude did not push or deploy anything.

## 4. After deployment

- [ ] Remove `SCHOOL_REGISTRATION_SECRET` from Vercel once the school is registered; redeploy.
- [ ] Check *Vercel → Cron Jobs* shows the lesson-plan notification job and `CRON_SECRET` is set.
- [ ] Watch Firestore *Indexes* until all show "Enabled".
- [ ] Set timezone, grading scale, student login prefix/domain in **Admin → Settings**.
- [ ] Import or enter classes, teachers, students, fee structures (the new database starts empty).
- [ ] Optional: custom domain, `NEXT_PUBLIC_APP_URL`, Resend domain verification — `VERCEL-SETUP.md` §6.
- [ ] Optional: enable `ADMIN_MFA_ENABLED=true`; enable GitHub secret scanning; set a Google Cloud budget alert.
- [ ] Optional: `npm run test:rules` (needs Java + Firebase CLI) to verify the security rules on the emulator.
