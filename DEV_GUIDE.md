# PST Traccar Web (autotrack) — Development & Maintenance Guide

This is a **customized fork of upstream [traccar/traccar-web](https://github.com/traccar/traccar-web)**, structured as a layer of PST changes on top of upstream so we can keep pulling upstream updates.

Unlike the server fork (which is nearly all additive), this UI fork **reskins many upstream files** — so upstream merges here are real work. Read this before making changes or pulling upstream.

---

## 1. How this repo is structured

| Branch | What it is | Never do |
|--------|-----------|----------|
| `master` | Clean mirror of `origin/master` (github.com/traccar/traccar-web). Tracks upstream. | Never commit PST code here. |
| `pst` | The fork: upstream history + PST's "autotrack" customizations. **This is what we build, run, and develop on.** | Never rebase away the merge history. |

- **Upstream remote:** `origin` → `https://github.com/traccar/traccar-web.git`
- **Fork base:** tag `v6.12.1` — the version PST forked from. The `pst` layer was reconstructed on it, then merged forward to `v6.14.5`.
- **This repo is the server's `traccar-web` submodule.** The server fork points its submodule at this repo's `pst` branch. (Not wired to a remote yet — currently local branches only.)

### What PST customizes (the layer)

Two kinds of change — keep this section current:

**A. New files (purely additive — these never conflict):** custom dashboard & nav (`login/LandingPage.jsx`, `main/OverviewPage.jsx`, `main/Sidebar.jsx`, `main/Header.jsx`, `main/DeviceListTable.jsx`, `main/AddDeviceModal.jsx`, `main/MapStats.jsx`, `main/OverviewStatusCard.jsx`), the **tasks feature** (`src/tasks/` — `TasksPage`, `TaskListItem`, `TaskEditor`, `TaskLinkMenu`, `DriverTaskPage`, `taskModel`, `taskTheme`; `store/tasks.js`; `map/task/` incl. `MapTaskStopPicker`; and the public, logged-out driver route `/driver/:token`), `store/ui.js`, custom map controls (`map/legend/`, `map/switcher/`, `map/geocoder/`, `map/notification/`), custom settings dialogs (`settings/components/*Dialog.jsx`), autotrack branding (`index.html`, PWA manifest in `vite.config.js`, `public/logo.png`/`login.png`/`landingpage.png`/`icon/`), and the dev-proxy in `vite.config.js`.

**B. Reskinned upstream files (these DO conflict on upgrade):** ~90 files across `common/components`, `main/`, `map/`, `reports/`, `settings/`, plus `App.jsx`, `Navigation.jsx`, `theme/`, `l10n/`. This is where upstream-merge effort concentrates. Task-feature edits inside them: `SocketController.jsx` (`removedTasks` branch), `main/EventsDrawer.jsx` (task event detail line), `Navigation.jsx` (lazy `DriverTaskPage` + `/driver/:token` route outside `<App>`), `main/MainMap.jsx` (task leftovers removed), and the `task*`/`eventTask*` keys appended to `l10n/en.json` and `l10n/id.json`.

---

## 2. The layering technique (follow this for ALL new UI work)

Upstream churns the UI heavily (a full MUI v7→v9 migration happened in one release window). The way to keep merges survivable is to **minimize how much of upstream's own files we edit**:

### Rule 1 — Build features as NEW components, not edits to upstream ones
- New page/widget → new file under `src/` (like `OverviewPage`, `Sidebar`, the `tasks/` feature). Additive files never conflict. ✅
- Need a variant of an upstream component → **wrap it or copy it to a new file**, don't fork the original in place.

### Rule 2 — When you must edit an upstream file, keep the edit small and surgical
- Change the fewest lines; avoid reformatting or re-ordering imports (upstream's eslint/prettier will rewrite the same regions, turning small edits into whole-file conflicts).
- Every reskinned upstream file is a guaranteed future merge conflict — reskin via **new CSS/`sx`/theme** or a wrapper where you can, instead of rewriting the upstream component body.

### Rule 3 — Centralize branding/theme instead of sprinkling it
- Put colors/fonts/branding in `common/theme/` + `index.html` + the PWA manifest. Editing one theme file conflicts far less than hard-coding `#0F4F48` into 40 components.

### Rule 4 — Match upstream's lint bar as you write
- CI runs `npm run lint` with `--max-warnings 0` under upstream's eslint config. Write to it (no conditional hooks, no `Date.now()` in render, lazy `useState(() => ...)`, stable dep arrays, keys on lists). PST's original code violated ~50 of these and had to be cleaned during the last upgrade — don't reintroduce them.

### Anti-patterns
- ❌ Rewriting an upstream component's body to restyle it (restyle via theme/`sx`/wrapper instead).
- ❌ Reformatting upstream files or churning imports.
- ❌ Committing PST changes onto `master`.
- ❌ Adding deps without matching upstream's versions (causes lockfile/override conflicts — see §3).

---

## 3. Maintenance — pulling updates from upstream

Do this **every upstream release**. The conflict surface grows fast (last catch-up was ~2 minor versions = 54 conflicted files); staying current keeps each merge small.

### The update loop

```bash
# 1. Refresh the upstream mirror
git checkout master
git fetch origin
git merge --ff-only origin/master

# 2. Merge the next upstream release into our layer (use the tag, not bleeding master)
git checkout pst
git merge v6.XX.Y                         # 3-way merge; conflicts land in our reskinned files

# 3. Resolve conflicts (see below)

# 4. Reconcile deps + GATE with build AND lint — never trust a clean merge
npm install                               # regenerate lockfile against merged package.json
npm run build                             # vite build — catches removed/renamed APIs
npm run lint                              # eslint --max-warnings 0 — catches dropped imports & more

# 5. Commit the merge once build + lint are green
```

### Resolving conflicts
- `git diff --name-only --diff-filter=U` lists conflicts. They cluster in the **reskinned files** (§1-B).
- For each: **adopt upstream's structural/library change as the base, re-apply PST's visual/behavioral intent on top.** When both sides rewrote the same component, keep PST's product behavior but express it with upstream's new APIs.
- Delete/modify conflicts (upstream deleted a file we edited) usually mean upstream **migrated** that control — check whether anything still imports our version; if not, drop ours and adopt upstream's replacement.
- Dependency conflicts (`package.json`): take **upstream's** versions (the migrated code expects them). Then let `npm install` rebuild the lockfile — don't hand-merge `package-lock.json`.
- ⚠️ **Do NOT assume `overrides` are obsolete.** The `overrides` block carries deliberate, required pins. In particular **`"stylis": "4.2.0"` is REQUIRED**: `AppThemeProvider.jsx` imports `{ prefixer }` from the top-level `stylis` package and passes it to `@emotion/cache`, whose *internal* serialize is `stylis` 4.2.0. If top-level stylis floats to 4.4.0, the prefixer middleware ABI mismatches emotion's 4.2.0 pipeline and the app **crashes on login** (`Cannot read properties of undefined (reading 'push')` in stylis, inside `<MainPage>`). Keep the `stylis` dep and override pinned to `4.2.0` through every upstream merge, even though upstream's own `package.json` says `^4.4.0`. This class of bug builds + lints clean and only appears at runtime — see the runtime-repro note in §4.

### ⚠️ The critical lesson: a clean merge is NOT a working merge — and neither is a clean build
Three layers of breakage, each caught by a different gate. All three happened on the last upgrade:
1. **Text conflicts** → resolved by hand (54 files).
2. **Removed/renamed APIs** in non-conflicted files → caught only by `npm run build`. Examples: upstream removed `useEffectAsync` (→ `useAsyncTask`); renamed the `AddCircleOutline` icon (MUI v9). The files using them didn't conflict at all — the build failed.
3. **Silently dropped code + latent bugs** → caught only by `npm run lint`. Example: the *automatic* merge of `LoginPage.jsx` (no conflict shown!) dropped its `Box` import — a runtime crash that only `no-undef` surfaced. Also flagged real conditionally-called hooks.

**So: always run `npm run build` AND `npm run lint` after a merge, and fix everything they report — even in files that never showed a conflict.**

### After a successful merge
- Update §1 if the layer changed.
- **Re-verify the PST-QA punch list** (below) — reskinned screens can build+lint clean while behaving wrong.
- Append to the merge log at the bottom.

---

## 4. PST-QA punch list (verify after every upstream merge)

**Always do a real runtime smoke test after a merge — build + lint passing is not enough.** Serve the built app against a running server, log in, and load the dashboard. Several post-merge bugs (a dropped import, the stylis ABI crash) build and lint clean and only surface at runtime. A quick headless check works: run the server, `npm run build`, point the server's `web.path` at `build/`, then drive a headless browser (or just open it) — log in and confirm `<MainPage>` renders without a console `pageerror`.

These build/lint clean but encode product decisions that can silently drift:
- **`settings/SharePage.jsx`** — PST posts to `/api/devices/share`; upstream v6.14.5 uses `/api/share/${type}`. **Must match the running server version.** If the server fork is on current upstream, this needs `/api/share/device`.
- **Rebuilt list pages** (`DevicesPage`, `UsersPage`, `GroupsPage`, `DriversPage`, `NotificationsPage`) — PST's custom paginated tables + inline dialogs, loading via `useAsyncTask`. Click through load / add / edit / delete → refresh.
- **Map** — nav zoom control intentionally removed; custom marker system kept over upstream's; `MapNotification` renders inside the map view.
- **`StatusCard`** — PST's simplified menu (no video/street-view/share items).
- **`SocketController`** — single reconnect path; verify live updates + alarm sound.
- **Driver link** — `/driver/:token` loads logged-out and is not caught by the `?token=` login handler.

---

## 5. Build & run quick reference

```bash
npm install          # (or npm ci once lockfile is stable)
npm start            # vite dev server (proxy configured in vite.config.js)
npm run build        # production build
npm run lint         # eslint --max-warnings 0  (CI gate)
```
- PST-local files (`CLAUDE.md`, `docs/`, `build/`, `dev-dist/`) are gitignored — don't commit them into the layer.

---

## Upstream merge log
- Base fork point: `v6.12.1` (2026-02-22).
- First catch-up: merged to `v6.14.5` — 54 conflicts resolved; migrated `useEffectAsync`→`useAsyncTask`, MUI v9 icon renames; full lint cleanup to eslint 10.
- _(append one line per future upstream catch-up merge)_
