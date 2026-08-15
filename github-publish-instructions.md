# Instructions: Publish "ARCWorks Calendar Widget" to GitHub

Paste this whole document to Gemini as its task brief. It already has the project folder path — have it scan `D:\ARCWorks System Monitor\ARCWorks Calendar Widget` first, then follow the steps below in order.

**Project folder:** `D:\ARCWorks System Monitor\ARCWorks Calendar Widget`
**Repo name:** `ARCWorks Calendar Widget`
**Visibility:** Public
**Requires:** Git installed, and either the GitHub CLI (`gh`) authenticated (`gh auth login`) or a GitHub account ready to create the repo via the web UI.

---

## Step 1 — Scan the project and confirm the stack

Have Gemini open the folder and confirm:
- It's an Electron app (check `package.json` for `electron`, `electron-builder` deps).
- Note the entry point (`main.js`), and whether `electron-builder` build config already exists in `package.json` or a separate `electron-builder.yml`.
- Note the current version in `package.json` (default from `npm init -y` is `1.0.0` — fine to keep for the first release).

## Step 2 — Add a proper `.gitignore` before anything else

**Important:** this project stores personal calendar notes and settings on disk (`data/notes.json`, `data/settings.json`). These must NOT be committed — they're the user's private data, not project code. Have Gemini create/update `.gitignore` with at least:

```gitignore
# Dependencies
node_modules/

# Build output
dist/
out/
build/
release/

# Electron packaging
*.exe
*.msi

# User data — never commit personal notes/settings
data/notes.json
data/settings.json

# Cached holiday data (regenerated at runtime)
holidays/*.json
!holidays/ph-holidays.json

# OS/editor cruft
.DS_Store
Thumbs.db
.vscode/
*.log
```

Adjust the `holidays/` rule if the static `ph-holidays.json` should ship in the repo (it should — it's reference data, not user data) but any auto-fetched per-year cache files should not.

## Step 3 — Choose and add a LICENSE

Default recommendation: **MIT License** — permissive, simple, standard for small open-source tools like this. Have Gemini create a `LICENSE` file at the repo root with the MIT text, copyright line as:

```
Copyright (c) 2026 ARCWorks
```

(Swap in the actual name/handle to appear as the copyright holder if different from "ARCWorks".)

## Step 4 — Write `README.md`

Have Gemini generate this from what it finds in the scanned folder (features, actual file structure, actual scripts in `package.json`). Structure:

1. **Title + one-line tagline**
2. **Screenshot/GIF placeholder** — `![screenshot](docs/screenshot.png)` (note: user should add a real screenshot later; Gemini should create a `docs/` folder with a placeholder note if no image exists yet)
3. **Features** — bullet list, pulled from the actual implemented behavior:
   - Month calendar display with independent month/year navigation
   - Per-date notes, hidden by default, revealed on click
   - Dates with notes visually highlighted
   - Translucent, blur-backed widget design
   - Adjustable scale (10/30/50/70/80/100%)
   - "Jump to today" button
   - Today's date highlighted
   - Weekend rows highlighted
   - Philippine holidays shown in distinct font/color (or user-location-based holidays, if implemented)
4. **Tech stack** — Electron version, Node version used, key deps (from `package.json`)
5. **Installation (for users)** — link to the Releases page and how to run the packaged `.exe`
6. **Building from source (for developers)**:
   ```bash
   git clone https://github.com/<username>/ARCWorks-Calendar-Widget.git
   cd ARCWorks-Calendar-Widget
   npm install
   npm start
   ```
7. **Building a release build locally**:
   ```bash
   npm run build
   ```
   (adjust to whatever the actual `package.json` script is called — Gemini should read it rather than assume)
8. **Project structure** — short tree, generated from what Gemini actually finds
9. **License** — one line, links to `LICENSE`
10. **Acknowledgments** (optional) — holiday data source if using a public API (e.g. Nager.Date)

## Step 5 — Add `CHANGELOG.md`

Use [Keep a Changelog](https://keepachangelog.com) format:

```markdown
# Changelog

All notable changes to this project will be documented in this file.

## [1.0.0] - 2026-08-16
### Added
- Initial public release
- Month calendar with month/year navigation
- Per-date notes with hidden-by-default display
- Note-highlighted, today-highlighted, and weekend-highlighted dates
- Philippine holiday highlighting
- Adjustable widget scale (10–100%)
- Translucent draggable desktop widget
```

Adjust the date/version if it differs.

## Step 6 — Add `CONTRIBUTING.md` (short, optional but recommended for a public repo)

Keep it brief: how to file issues, how to submit a PR, coding style expectations (if any), and that this is a personal/hobby project so response times may vary.

## Step 7 — Initialize git and push

```bash
cd "D:\ARCWorks System Monitor\ARCWorks Calendar Widget"
git init
git add .
git status   # sanity check: confirm node_modules/ and data/notes.json are NOT listed
git commit -m "Initial commit: ARCWorks Calendar Widget v1.0.0"
```

Create the repo and push (GitHub CLI, simplest path):

```bash
gh repo create "ARCWorks-Calendar-Widget" --public --source=. --remote=origin --push
```

(GitHub repo names can't contain spaces — use hyphens: `ARCWorks-Calendar-Widget`. The display title can still be "ARCWorks Calendar Widget" in the README's first heading.)

If `gh` isn't available, create the repo manually at https://github.com/new (name: `ARCWorks-Calendar-Widget`, public, no auto-generated README/license since you already have them locally), then:

```bash
git remote add origin https://github.com/<username>/ARCWorks-Calendar-Widget.git
git branch -M main
git push -u origin main
```

## Step 8 — Tag and create a GitHub Release

Build the distributable first:

```bash
npm run build
```

This should produce an installer/portable `.exe` under `dist/` (or wherever `electron-builder` is configured to output — Gemini should check the actual output path).

Tag and release:

```bash
git tag -a v1.0.0 -m "ARCWorks Calendar Widget v1.0.0"
git push origin v1.0.0

gh release create v1.0.0 "dist/ARCWorks Calendar Widget Setup 1.0.0.exe" \
  --title "v1.0.0 — Initial Release" \
  --notes-file CHANGELOG.md
```

(Replace the `.exe` filename with whatever `electron-builder` actually named the output — Gemini should check the `dist/` folder rather than assume the exact filename.)

If not using `gh`, do this step manually on GitHub: **Releases → Draft a new release → tag `v1.0.0` → attach the built `.exe`/installer from `dist/` → publish**.

## Step 9 — Polish the repo page (optional but nice)

- Add a short **Description** and relevant **Topics** to the repo (e.g. `electron`, `windows-widget`, `calendar`, `desktop-app`, `productivity`).
- Set the **social preview image** if a screenshot is available.
- Pin the repo on the GitHub profile if desired.

---

## Final checklist for Gemini to confirm before finishing
- [ ] `.gitignore` excludes `node_modules/`, build output, and personal `data/notes.json` / `data/settings.json`
- [ ] `LICENSE` file present at repo root
- [ ] `README.md`, `CHANGELOG.md`, `CONTRIBUTING.md` present
- [ ] Repo created as **public**, named `ARCWorks-Calendar-Widget`
- [ ] Initial commit pushed to `main`
- [ ] `v1.0.0` tag pushed
- [ ] GitHub Release published with the built installer/`.exe` attached
