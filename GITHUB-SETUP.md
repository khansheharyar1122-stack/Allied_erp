# GitHub Setup (new repository)

The cleaned project has **no `.git` folder and no remote**. It starts a fresh history; nothing from
the previous school's repository is carried over.

## 1. Create the repository

1. Sign in at <https://github.com> → **New repository**.
2. Name it (e.g. `newschool-management-system`), set it to **Private** (the code includes the
   school's logo and admin tooling), and **do not** add a README, `.gitignore` or licence
   (the project already has them).
3. Copy the repository URL, e.g. `https://github.com/<your-account>/newschool-management-system.git`.

## 2. Initialise Git in the clean project

Open PowerShell **inside the clean project folder** (the folder that contains `package.json`).

> Important on this computer: your home folder (`C:\Users\<you>`) is itself a Git repository.
> Always run `git init` inside the project folder so the new repo is separate, and check that
> `git rev-parse --show-toplevel` prints the project folder, not your home folder.

```powershell
git init -b main
```

```powershell
git rev-parse --show-toplevel
```

## 3. Check nothing secret is staged

```powershell
git add .
```

```powershell
git status
```

The list must **not** contain `.env.local`, `.env`, any `*adminsdk*.json` / service-account file,
`node_modules/`, `.next/` or `backups/`. `.env.example` is expected (placeholders only).
If something unexpected appears: `git rm --cached <file>` and add it to `.gitignore`.

## 4. First commit

```powershell
git commit -m "Initial commit: clean school management system"
```

## 5. Add the remote and push

```powershell
git remote add origin https://github.com/<your-account>/newschool-management-system.git
```

```powershell
git push -u origin main
```

GitHub will ask you to sign in (browser or a personal access token) the first time.

## 6. Verify the repository

1. Refresh the repository page: you should see `src/`, `scripts/`, `firestore.rules`, the setup guides, etc.
2. Confirm there is **no** `.env.local` and no service-account JSON in the file list.
3. *Actions* tab: the `security` workflow (`.github/workflows/security.yml`) runs typecheck, lint and
   tests on every push. It needs no secrets (it uses the in-memory store and the emulator).
4. Optional hardening: *Settings → Code security* → enable **Secret scanning** and **Push protection**;
   *Settings → Branches* → protect `main`.
