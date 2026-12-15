# Cleanup Report

Date: 2026-12-15. Source: `allied-management-system.zip` (611 MB, not modified).
Output: this folder (`New-School-Management-System-Clean`) and `New-School-Management-System-Clean.zip` next to it.

## Summary

- **The cleaned app builds and passes typecheck and lint (0 errors).**
- **Tests:** 36 of 37 suites in `npm test` pass. 1 suite (`production-fix-phase-test.ts`) has 2 failing
  assertions. It fails the same way on the **untouched original**, so the cleanup didn't cause it.
  Because of this, `npm test` as a whole exits with code 1 (§9, §10).
- No old school records, old Firebase credentials, `.env.local`, Git history or build output are in
  the clean project.
- School name and logo are kept and now set in one place: `src/config/school-identity.ts`.
- Old address, phone and e-mail were removed. Firebase is set only by environment variables, with
  placeholders.

## 1. Original archive structure

```
allied-school-management-system/
├── allied-school-management/      ← CURRENT app (git repo, 110 commits, HEAD 6ce525b, Dec 2026) — used as source
│   ├── src/ (app, components, lib, middleware.ts)   scripts/ (68 test + ops scripts)   tests/rules/
│   ├── public/images/ (logo.png, allied-schools-logo.jpeg, teacher-headshot.png)
│   ├── firestore.rules, firestore.indexes.json, storage.rules, firebase.json, .firebaserc, vercel.json
│   ├── .env.local  ← LIVE credentials of the old Firebase project (service-account private key)
│   ├── .env.example, README.md, COMPLETION_REPORT.md, patches/, .github/workflows/security.yml
│   ├── Allied-management-sytem/   ← older nested copy (Sep 2026, untracked)
│   ├── .next/ (old builds), node_modules/, .claude/worktrees/, firestore-debug.log, tsconfig.tsbuildinfo
│   ├── "ASD Daily Lesson Plan 2026-27.pdf" (blank template), "nursary november fee vouchers.docx" (real vouchers)
│   └── scripts/fee-cleanup-execute.ts, scripts/fee-investigation.ts (untracked one-off ops on live data)
├── allied-perf/, allied-release/  ← older git worktrees of the same app (Oct 2026)
├── backups/  ← full Firestore data exports of the old school (Nov 2026) + fix_data.mjs + dry-run report
├── _review-exam-datesheet/, main-check/ (empty)
└── package-lock.json (stray)
```

## 2. Technology and architecture

- **Next.js 15** (App Router, route handlers, middleware with CSP nonces), **React 19**, **TypeScript**, **Tailwind CSS 3**.
- **Firebase:** client SDK (`src/lib/firebase/config.ts`: Auth, Firestore, Storage, optional App Check) and
  Admin SDK (`src/lib/firebase/admin.ts`). Data access goes through `src/lib/firebase/server-db.ts`. It has an
  in-memory fallback store that is used **only** in local development and tests when no Firebase
  credentials are set; production refuses to start without them.
- **Auth:** Firebase Email/Password plus a signed `allied_session` JWT cookie (`jose`), bcrypt for student
  passwords, optional admin TOTP MFA, CSRF/origin checks and rate limiting.
- **Multi-tenant:** every document carries `schoolId`; `firestore.rules` enforces school isolation and roles.
- **Modules:** Admin, Teacher, Student and Parent portals. Students, teachers, classes/sections, subjects
  and allocation, admissions/import, attendance (students and teachers, with lock), fees (structures,
  challans, vouchers, yearly ledger, transaction import), exams/marks/results, report cards, mark sheets,
  timetable (with AI image import), lesson plans and the cron job, observations, announcements and
  notifications, documents/files, audit log, locked records, reports, settings.
- **Hosting:** Vercel (`vercel.json` cron). **E-mail:** Resend or SMTP via `nodemailer`, with Firebase's
  own mailer as fallback. **Optional AI:** `@anthropic-ai/sdk` for reading timetable images.

## 3. Files preserved

All 336 version-controlled files of `allied-school-management`, apart from the exceptions in §4: all of
`src/`, `scripts/` (tests and generic admin tools), `tests/rules/`, `public/images/`, `patches/`,
`.github/workflows/`, `firestore.rules`, `firestore.indexes.json`, `storage.rules`, `firebase.json`,
`vercel.json`, `next.config.ts`, `tailwind.config.ts`, `postcss.config.js`, `eslint.config.mjs`,
`tsconfig.json`, `next-env.d.ts`, `package.json`, `package-lock.json`, `.env.example`, `.gitignore`, `README.md`.
Rules and indexes contained no project-specific IDs and are unchanged.

## 4. Files removed or not copied

| Item | Reason |
|---|---|
| `.env.local` | Live credentials of the old Firebase project |
| `.git/` (history), `.claude/worktrees/` | Fresh history required. History was scanned first (§7) |
| `.next/`, `node_modules/`, `tsconfig.tsbuildinfo`, `firestore-debug.log` | Build output, caches, logs |
| `backups/` (2 full data exports, a dry-run report, `fix_data.mjs`) | Real school records |
| `nursary november fee vouchers.docx` | Real student fee vouchers |
| `ASD Daily Lesson Plan 2026-27.pdf` | Blank template of the old school, not used by the code |
| `scripts/fee-cleanup-execute.ts`, `scripts/fee-investigation.ts` | Untracked one-off scripts written for the old school's live fee data |
| `scripts/seed-firebase.ts` + `npm run seed` | Wrote a demo school (fake Islamabad address, phone, principal, students, fees) into Firestore. No test or code depended on it |
| `COMPLETION_REPORT.md` | Status handoff for the old deployment |
| `Allied-management-sytem/`, `allied-perf/`, `allied-release/`, `main-check/`, `_review-exam-datesheet/`, stray `package-lock.json` | Older duplicate copies or empty folders |

Everything above remains in the original extracted folder. Nothing was deleted from the source.

## 5. Files modified

| File | Change |
|---|---|
| `src/config/school-identity.ts` | **New.** Holds school name, app name, short code `ASD`, portal titles, login domain and logo paths (same values as before) |
| `src/app/layout.tsx`, `login`, `reset-password`, `register-institution-x7k2p`, `admin/page`, `admin/students/new`, `admin/teachers`, `admin/marksheets`, `admin/lesson-plans`, `teacher/lesson-plans`, `teacher/my-class-marksheet`, `student/page`, `print/lesson-plan/[id]` | Hardcoded name, logo and `ASD` strings replaced with `SCHOOL_IDENTITY.*` (rendered text unchanged). Placeholders that used a real-looking person or campus (`sana.javaid@…`, "Model Town Campus", "Dr. Tariq Mehmood") made generic |
| `src/components/AdminSidebar.tsx`, `StudentNav.tsx`, `TeacherNav.tsx`, `FeeVoucher.tsx`, `ReportCardView.tsx` | Same identity refactor |
| `src/app/api/dashboard`, `api/marksheets`, `api/settings` routes, `src/lib/account-email.ts`, `src/lib/email-service.ts`, `src/lib/student-login-id.ts` | Fallback school name, login prefix and domain read from the identity config |
| `src/lib/firebase/config.ts`, `src/lib/firebase/admin.ts` | Dev-only fallback values renamed from an old-school placeholder name to `demo-placeholder-project`. Fake sender/app IDs and measurement ID neutralised. Production fail-fast is unchanged |
| `src/lib/firebase/server-db.ts` | Address, phone, e-mail, principal and campus blanked in the local in-memory demo seed |
| `.firebaserc` | old project ID → `your-new-firebase-project-id` |
| `.env.example` | Added `CRON_SECRET` (it was used by code but undocumented) and `FIREBASE_STORAGE_BUCKET`; fixed a reference to a missing document |
| `.gitignore` | Added `.vercel/`, `.firebase/`, `*.log`, `backups/`, `/out/`, `/coverage/`, OS files; dropped obsolete entries |
| `package.json`, `package-lock.json` | Package name → `school-management-system`; removed the `seed` script |
| `README.md` | Old Firebase project values removed; environment section points to `.env.example`; demo logins labelled development-only |
| `scripts/set-admin-display-name.ts`, `scripts/timetable-import-phone-admin-test.ts` | A real administrator's name in a usage example and a test fixture replaced with a generic name |
| `CLEANUP-REPORT.md`, `GITHUB-SETUP.md`, `FIREBASE-SETUP.md`, `VERCEL-SETUP.md`, `SETUP-CHECKLIST.md` | **New** documentation |

No business logic, UI layout, database schema, rules or indexes were changed.

## 6. Old school data removal

- Firestore holds the real students, teachers, parents, fees, attendance, exams, etc. The source code
  contains none of it. The only copies in the archive were `backups/*.json` and the `.docx` vouchers, and
  neither is in the clean project.
- Real school contact details (address, phone, e-mail, principal) lived only in the old Firestore
  `settings`/`schools` documents. Printed vouchers and report cards read them from there, so the new
  school enters its own in **Admin → Settings**. If missing, the app shows "not configured" instead of
  making something up.
- No social media links, WhatsApp numbers or website URLs of the old school were found in the code.
- What is **kept** on purpose: fictional demo users in the in-memory dev store (`admin@alliedschool.edu`,
  "Zainab Khan", …) and synthetic test fixtures in `scripts/`. They are generated data that the test
  suites need (`security-regression-test.ts` alone references them 62 times), not real records. They are
  never used when Firebase credentials are configured.

## 7. Firebase cleanup

- The old project ID was found in `.firebaserc` and `.env.local`. It is now in neither.
- Old web API key, client e-mail and private key were found only in `.env.local`. Not copied.
- No hardcoded live credentials in source. `config.ts`/`admin.ts` read only environment variables, and
  production builds fail if the 6 `NEXT_PUBLIC_FIREBASE_*` or `FIREBASE_PROJECT_ID` are missing.
- **Git history scan** (all 110 commits): no private keys, no `.env.local`, no service-account files ever
  committed. Only dummy keys (`AIzaSyDumm…`, `re_xxxxx…`) appear.
- The clean folder was scanned for the old project ID, real-looking API keys, private keys, the old
  GitHub remote and old contact strings: **none found**.

## 8. Security issues discovered

1. **High — the original ZIP contains live secrets and personal data:** `.env.local` (the old project's
   service-account private key and JWT secret) and `backups/` (full school data exports). The `.next`
   folders also contain the old public Firebase config. Keep the ZIP private. If it was shared, **delete
   the old service-account key** in the old project and rotate the old `JWT_SECRET`.
2. The original GitHub remote of the old repository is not referenced
   anywhere in the clean project.
3. `src/app/api/auth/login/route.ts` has hardcoded demo passwords. They are accepted only when the app
   is not deployed and has no Firebase credentials (`devLoginAllowed()`). This is unchanged and is low
   risk, but documented here.
4. The institution-registration page path (`/register-institution-x7k2p`) is public. The actual control is
   `SCHOOL_REGISTRATION_SECRET`; remove it after the first registration.

## 9. Verification (actual results)

Environment: Node v24.18.1, npm 11.16.0, Windows. `npm ci` installed 624 packages and `patch-package` applied the jwks-rsa patch.

| Check | Result |
|---|---|
| `npm run typecheck` (`tsc --noEmit`) | **Pass**, 0 errors |
| `npm run lint` | **Pass**, 0 errors, 23 warnings (`<img>` element and React hook-dependency warnings; lint was not run on the original for comparison) |
| `npm run build` (throwaway placeholder env values) | **Pass**, all routes compiled |
| `npm test` (37 suites chained with `&&`) | **Exit 1**: stops at suite 2, which has 2 failures |
| Same 37 suites run individually (`NODE_ENV=test`) | **36 suites pass, 1 fails**: 1,529+ assertions passed (transaction-import prints only "FAILED: 0"); 2 failed |
| `test:security` / `test:phase3` / `test:session-lock` / `test:teacher-scoping` (CI suites) | **Pass**: 130 / 22 / 41 / 19, 0 failures |
| Failing suite on the **untouched original** | **Same 2 failures** (82 passed, 2 failed), so they were there before the cleanup |
| `test:rules`, `test:quota` | **Not run**: they need the Firebase emulator (Java + firebase-tools) |
| Runtime against a real Firebase project | **Not done**: no new project exists yet |

## 10. Known issues and risks

- **Inherited failing tests** (`scripts/production-fix-phase-test.ts`): "Re-saving the same date/class
  updates the existing record" and "Admin override of a locked record still works". The original's last
  commits added an "immediate attendance lock", and these older assertions conflict with it. Logic was
  not changed (out of scope). Decide whether the test or the lock behaviour is wrong. Until then CI
  (`npm test`) will be red.
- The school name, logo, `ASD` short code, `@alliedschool.edu` default login domain and dashboard mottos
  are still the old school's, as instructed. Change them in `src/config/school-identity.ts` and `public/images/`.
- Internal identifiers keep the old prefix: the `allied_session` cookie name, JWT issuer `allied-sms`, the
  dev school id `allied-school-main`, and the emulator project `demo-allied-rules-test`. Renaming them has
  no benefit and could break tests or sessions, so they were left alone.
- `npm ci` on npm 11 warns that some dependency install scripts (esbuild, protobufjs, …) are not
  allow-listed. The build and tests worked regardless.
- Storage on a new Firebase project needs the Blaze plan.

## 11. Manual actions still required

See `SETUP-CHECKLIST.md`. In short: secure the old project's key → create the new Firebase project →
fill `.env.local` → deploy rules and indexes → register the school → GitHub repo → Vercel project and env →
authorised domains → e-mail provider → enter school contact details in Settings.
