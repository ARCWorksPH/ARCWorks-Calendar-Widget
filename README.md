# ARCWorks Calendar Widget

<div align="center">
  <img src="assets/logo.png" alt="ARCWorks Logo" width="120" />
  <br />
  <h3>A sleek, translucent desktop calendar widget for Windows with persistent notes and dynamic scaling.</h3>

  <p>
    <a href="https://github.com/ARCWorksPH/ARCWorks-Calendar-Widget/releases"><img src="https://img.shields.io/github/v/release/ARCWorksPH/ARCWorks-Calendar-Widget?style=flat-square&color=blue" alt="Release" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-green.svg?style=flat-square" alt="License: MIT" /></a>
    <img src="https://img.shields.io/badge/Platform-Windows%2010%20%7C%2011-blue?style=flat-square" alt="Platform" />
    <img src="https://img.shields.io/badge/Built%20With-Electron-47848F?style=flat-square&logo=electron" alt="Electron" />
  </p>
</div>

---

## 🌟 Overview

**ARCWorks Calendar Widget** is a lightweight, frameless desktop gadget designed for Windows. Featuring an ultra-clean glassmorphic UI with dynamic acrylic backdrop blur, it sits gracefully on your desktop to provide immediate date awareness, quick-jump month/year navigation, and date-based note taking without cluttering your workflow.

---

## ✨ Features

- 🪟 **Glassmorphism Aesthetic**: Frameless, translucent dark acrylic design with real-time backdrop blur and smooth rounded corners.
- 📅 **Interactive Month Grid**: 42-cell calendar grid with seamless date math, day-of-week headers, and month-spanning day displays.
- 📝 **Per-Date Note Taking**: Click any date to open an inline note dialog. Save thoughts, reminders, or agendas (up to 5,000 characters per note).
- 🎨 **Visual Highlighting Channels**:
  - **Today**: Distinct electric blue outline and ambient glow.
  - **Active Notes**: Warm amber tint on dates with saved notes.
  - **Weekends**: Soft coral red accent for Saturday and Sunday.
  - **Adjacent Months**: Low-opacity numbers for preceding and succeeding month days.
- 🔍 **Dynamic Window Scaling**: Quick size presets (**70%**, **80%**, **100%**, **150%**) with intelligent screen-boundary clamping.
- 📌 **Always on Top & Position Memory**: Toggle window pinning on or off. The widget automatically remembers its exact desktop placement across reboots.
- ⚡ **System Tray Integration**: Stays discreetly alive in the Windows system tray with a context menu to Show, Hide, or Quit.
- ⌨️ **Keyboard Friendly**:
  - <kbd>Ctrl</kbd> + <kbd>S</kbd> — Quick-save note in the editor.
  - <kbd>Esc</kbd> — Close note editor, picker popovers, or settings panel.
  - <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>0</kbd> — Emergency scale reset to 100%.

---

## 📥 Installation

Download the latest version from the **[Releases](https://github.com/ARCWorksPH/ARCWorks-Calendar-Widget/releases)** page:

| Package | Description |
| :--- | :--- |
| **`ARCWorks Calendar Widget Setup 1.0.0.exe`** | Standard Windows NSIS installer with desktop & start menu shortcuts. |
| **`ARCWorks Calendar Widget 1.0.0.exe`** | Standalone portable executable. No installation required. |

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| <kbd>Ctrl</kbd> + <kbd>S</kbd> | Save the currently active note |
| <kbd>Esc</kbd> | Dismiss note editor / close open panels |
| <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>0</kbd> | Emergency reset widget scale to 100% |

---

## 🛠️ Building from Source

### Prerequisites
- [Node.js](https://nodejs.org/) (v20+ LTS recommended)
- [npm](https://www.npmjs.com/)

### 1. Clone the Repository
```bash
git clone https://github.com/ARCWorksPH/ARCWorks-Calendar-Widget.git
cd ARCWorks-Calendar-Widget
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Run in Development Mode
```bash
npm start
```

### 4. Build Distributables
To package both the NSIS installer and the standalone portable binary for Windows:
```bash
npm run build
```
Packaged binaries will be generated in the `dist/` directory.

---

## 📂 Project Structure

```
ARCWorks-Calendar-Widget/
├── assets/                    # Application icons, logos, and graphic assets
│   ├── icon.ico               # Windows executable & tray icon
│   └── logo.png               # ARCWorks branding logo
├── data/                      # Local data placeholder (.gitkeep)
├── docs/                      # Documentation assets & screenshots
├── holidays/                  # Holiday dataset directory (.gitkeep)
├── notes/                     # Architecture notes and roadmap specs
├── index.html                 # Main interface DOM structure & dialogs
├── main.js                    # Electron main process (window, tray, IPC, persistence)
├── preload.js                 # ContextBridge security bridge
├── renderer.js                # UI state management & date logic
├── style.css                  # Glassmorphism styling, layout & animations
├── package.json               # NPM scripts, dependencies & electron-builder config
├── CHANGELOG.md               # Version release notes
├── CONTRIBUTING.md            # Guidelines for issues and contributions
└── LICENSE                    # MIT License
```

---

## 💾 Data Persistence

Personal notes and user preferences are automatically saved in the user's local AppData directory:
- **Notes**: `%APPDATA%\arcworks-calendar-widget\notes.json`
- **Settings**: `%APPDATA%\arcworks-calendar-widget\settings.json`

*(User data is kept completely local and is never tracked by git).*

---

## 🤝 Contributing

Contributions, feature suggestions, and bug reports are welcome! Please check out [CONTRIBUTING.md](CONTRIBUTING.md) for details on how to get started.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE) — see the [LICENSE](LICENSE) file for details.

Developed with ❤️ by **[ARCWorks](https://portfolio.arkworksph.online/)**.
