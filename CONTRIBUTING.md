# Contributing to ARCWorks Calendar Widget

Thank you for your interest in contributing to **ARCWorks Calendar Widget**! We welcome community contributions, suggestions, and feedback to make this desktop tool better for everyone.

---

## 💡 How Can I Contribute?

### 1. Reporting Bugs
- Check the [Issues tab](https://github.com/ARCWorksPH/ARCWorks-Calendar-Widget/issues) to ensure your bug hasn't already been reported.
- Open a new issue with a descriptive title.
- Provide clear steps to reproduce the issue, including:
  - Your Windows version (Windows 10, 11).
  - Display resolution and Windows DPI scale settings.
  - Expected behavior vs. actual behavior.
  - Any relevant error messages or console logs.

### 2. Suggesting Enhancements & Features
- Open an issue describing the feature, the problem it solves, and how you envision it working.
- Feel free to include mockups, wireframes, or UI inspiration.

### 3. Submitting Pull Requests (PRs)
1. Fork the repository on GitHub.
2. Clone your fork locally:
   ```bash
   git clone https://github.com/<your-username>/ARCWorks-Calendar-Widget.git
   cd ARCWorks-Calendar-Widget
   ```
3. Create a descriptive feature branch:
   ```bash
   git checkout -b feature/my-new-feature
   ```
4. Make your changes and test locally with `npm start`.
5. Ensure your code conforms to the clean, vanilla architecture of the project without introducing unnecessary third-party dependencies.
6. Commit your changes with clear, semantic commit messages:
   ```bash
   git commit -m "feat: add keyboard navigation across dates"
   ```
7. Push to your branch and open a Pull Request against `main`.

---

## 🎨 Code Style Guidelines

- **Vanilla Stack**: Keep the core lightweight — avoid heavy frontend frameworks unless discussed.
- **IPC Isolation**: Always route renderer-to-main communication securely through `preload.js` with `contextBridge`.
- **Styling**: Maintain the sleek glassmorphism aesthetic with CSS custom properties and clean modular CSS.
- **Cross-DPI Support**: Ensure UI elements and window calculations scale properly across multi-monitor setups.

---

## 📜 Code of Conduct

Please be respectful, constructive, and considerate when interacting with contributors and maintainers.

Happy coding! 🚀
