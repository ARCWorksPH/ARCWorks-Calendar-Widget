# Windows Desktop Calendar Widget — Build Roadmap

A step-by-step spec you can hand to a local AI (Ollama model, Cursor, Continue, etc.) one phase at a time. Each phase has a goal, concrete tasks, and a "prompt seed" you can paste to the AI.

---

## 0. Tech Stack Decision

**Recommended: Electron (HTML/CSS/JS)**
- Easiest to get transparency, custom shapes, and CSS-driven visuals (translucency, blur, scaling) working fast.
- Local AI tools are strongest at HTML/CSS/JS — faster iteration, more training data to draw from.
- Packaging via `electron-builder` gives you a portable `.exe`.

**Alternative: WPF (C#/.NET)**
- Lower memory/CPU footprint, feels more "native" as a Windows gadget.
- Better if you already know C#. Harder for translucency/blur (needs DWM composition APIs) and slower to iterate with AI pair-programming.

This roadmap assumes **Electron**. If you pick WPF instead, the phases stay the same — only the snippets change (I can redo them in C# on request).

### Project structure
```
calendar-widget/
├── main.js              # Electron main process (window, tray, persistence)
├── preload.js            # secure bridge between main & renderer
├── index.html
├── renderer.js            # calendar logic, rendering
├── style.css
├── data/
│   ├── notes.json         # { "2026-08-15": "note text", ... }
│   └── settings.json       # { scale: 100, alwaysOnTop: true, ... }
├── holidays/
│   └── ph-holidays.json    # { "2026-08-21": "Ninoy Aquino Day", ... }
└── package.json
```

## NOTE - Project structure created

## Phase 1 — Environment Setup
- [ ] Install Node.js LTS + npm.
- [ ] `npm init -y`, install `electron`, `electron-builder`, `electron-store` (simple persistent JSON storage).
- [ ] Create a frameless, transparent `BrowserWindow` that opens to a blank rounded rectangle — prove transparency works before building UI.

**Prompt seed:** *"Create a minimal Electron app with a frameless, transparent, always-on-top BrowserWindow of size 320x360 that shows a single rounded div with a semi-transparent background, draggable by the whole window."*

Key `main.js` config:
```js
new BrowserWindow({
  width: 320, height: 360,
  frame: false,
  transparent: true,
  resizable: false,
  alwaysOnTop: true,
  skipTaskbar: false,
  webPreferences: { preload: path.join(__dirname, 'preload.js') }
});
```
## NOTE Node.js LTS + npm
---

## Phase 2 — Core Calendar UI (Month grid)
- [ ] Render a 7-column grid (Sun–Sat) for the current month using vanilla JS date math (or `date-fns`).
- [ ] Header row: **"Month YYYY"** text, with `<` / `>` arrows or dropdowns to change month and year independently.
- [ ] Days from prev/next month shown grayed-out to fill the grid (optional, but standard UX).

**Prompt seed:** *"Write a renderer.js function `renderCalendar(year, month)` that builds a 6x7 grid of date cells into a container div, using a template with a `data-date="YYYY-MM-DD"` attribute per cell."*


## Phase 3 — Data Layer: Notes
- [ ] Store notes as a flat JSON object keyed by ISO date: `{"2026-08-15": "Buy groceries"}`.
- [ ] Use `electron-store` (or plain `fs` read/write to `data/notes.json`) — main process owns the file, renderer talks to it via IPC (`ipcRenderer.invoke`).
- [ ] Functions needed: `getNote(date)`, `setNote(date, text)`, `deleteNote(date)`, `hasNote(date)`.

**Prompt seed:** *"Add an IPC handler in main.js for 'notes:get', 'notes:set', 'notes:delete' backed by electron-store, and expose them in preload.js via contextBridge as `window.notesAPI`."*

---

## Phase 4 — Note Interaction Behavior (your rule #2 & #3)
- [ ] Notes are **hidden by default** — a date cell shows only the number, no note text.
- [ ] Clicking (or hovering, your choice) a date opens a small inline popover/textarea anchored to that cell for viewing/editing the note.
- [ ] Popover closes on outside click or Escape; saves on blur or explicit "Save" button.

**Decision needed:** click-to-open vs hover-to-preview. Click is more reliable for a desktop widget (hover can misfire); recommend **click opens popover, hover shows a subtle tooltip preview only**.

---

## Phase 5 — Visual Highlighting Rules
Apply CSS classes per cell based on state (a cell can have more than one class):

| Condition | Class | Style idea |
|---|---|---|
| Has a note | `.has-note` | distinct background tint (e.g. soft amber) |
| Is today | `.is-today` | bold outline/ring + accent background |
| Is Sat/Sun | `.is-weekend` | subtle row-level tint behind Sat & Sun columns |
| Is a holiday | `.is-holiday` | different font-family/weight + colored text (e.g. red) |

- [ ] Precedence rule: decide what wins when multiple apply (e.g. today + holiday). Recommend: today = ring/border (always visible), holiday = text color/font (always visible), note = background fill (base layer) — since they're different visual channels, they can safely stack without conflict.

**Prompt seed:** *"Given a date's state object `{isToday, isWeekend, isHoliday, hasNote}`, write a function `getCellClasses(state)` returning the right CSS class list, and corresponding CSS rules that layer correctly (background for note/weekend, border for today, text style for holiday)."*

---

## Phase 6 — Holidays
- [ ] Start with a static `ph-holidays.json` per year (regular + special non-working days from the Philippine official proclamation).
- [ ] Optional upgrade: pull automatically from a free public holiday API (e.g. Nager.Date `date.nager.at/api/v3/PublicHolidays/{year}/PH`) at app start, cache locally, fall back to the static file if offline.
- [ ] Optional: detect user's country via IP geolocation (e.g. `ipapi.co`) and fetch that country's holiday set instead of hardcoding PH — falls back to PH if detection fails or user is in the Philippines.

**Prompt seed:** *"Write an async function `loadHolidays(year, countryCode='PH')` that first tries fetching from the Nager.Date public holidays API, caches the result to holidays/{countryCode}-{year}.json, and falls back to that cached/static file if the fetch fails."*

---

## Phase 7 — Translucency & Scaling
- [ ] Translucency: combine Electron's `transparent: true` window with CSS `background: rgba(20,20,20,0.55)` and `backdrop-filter: blur(12px)` on the root container (Windows 10/11 support this well via Chromium).
- [ ] Scaling control: a slider/dropdown with steps **10 / 30 / 50 / 70 / 80 / 100%**, applied via a CSS custom property, e.g. `document.documentElement.style.setProperty('--scale', 0.5)` and `transform: scale(var(--scale))` on the widget's root wrapper — remember to also resize the actual Electron window (`win.setSize`) so it doesn't leave dead space or clip content.

**Prompt seed:** *"Add a scale control (buttons or dropdown: 10,30,50,70,80,100%) that applies `transform: scale()` to the widget root and resizes the BrowserWindow to match, keeping it anchored at its current top-left position."*

---

## Phase 8 — Header Controls & "Today" Button
- [ ] Month/Year in header, each clickable to open a quick picker (dropdown of months, and a small year stepper or input).
- [ ] A "Today" / home icon button that resets the view to the current real-world month and re-centers the highlight on today's date.

---

## Phase 9 — Windows Widget Behavior
- [ ] Draggable window (since it's frameless): implement drag via a `-webkit-app-region: drag` CSS region on the header, `no-drag` on interactive controls.
- [ ] Persist window position, size/scale, and always-on-top state between launches (`settings.json`).
- [ ] Optional: system tray icon with "Show/Hide" and "Quit", and "Launch on Windows startup" toggle (`app.setLoginItemSettings`).

---

## Phase 10 — Packaging
- [ ] Configure `electron-builder` for a Windows portable `.exe` or NSIS installer.
- [ ] Test on a clean Windows machine/VM if possible (permissions, DPI scaling behavior at 100%/125%/150% Windows display scaling).

---

## Phase 11 — Testing Checklist
- [ ] Month/year navigation at boundary cases (Dec→Jan, Jan→Dec, leap years).
- [ ] Notes persist after app restart.
- [ ] Highlight precedence looks correct when today + weekend + holiday + note overlap on the same cell.
- [ ] Scaling at every step (10–100%) keeps text legible and window bounds correct.
- [ ] Translucency renders correctly over different desktop backgrounds (light and dark wallpapers).
- [ ] Holiday data correct for the current year (and next year, near Dec 31).
- [ ] "Today" button works after navigating several months away.

---

## Suggested build order (if working incrementally with the AI)
1. Phase 1 → 2 (get a visible, transparent, real calendar grid on screen)
2. Phase 5 (today + weekend highlighting — cheap visual win, easy to verify)
3. Phase 3 → 4 (notes storage + hidden/reveal interaction)
4. Phase 6 (holidays)
5. Phase 7 (translucency polish + scaling)
6. Phase 8 → 9 (header controls, drag, persistence, tray)
7. Phase 10 → 11 (package + test)

This order front-loads the parts that are visually verifiable early, so you can tell quickly if the AI's output is on track before layering on the trickier persistence/packaging work.
