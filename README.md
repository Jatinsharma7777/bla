# ⚡ CodeLab IDE

A fully functional **Online IDE (Integrated Development Environment)** that runs entirely in the browser — no backend, no build step, no installation required.

![CodeLab IDE](https://img.shields.io/badge/CodeLab-IDE-007acc?style=for-the-badge&logo=visual-studio-code)

---

## 🚀 Features

| Feature | Details |
|---|---|
| **Code Editor** | Powered by [CodeMirror 5](https://codemirror.net/) with syntax highlighting, line numbers, auto-indentation, bracket matching, and keyboard shortcuts |
| **Multi-language** | HTML, CSS, JavaScript, Python (via [Skulpt](https://skulpt.org/)) |
| **Run / Execute** | HTML & CSS render in a sandboxed `<iframe>` preview; JavaScript output captured in a console panel; Python executed via Skulpt |
| **Output Panel** | Tabbed view: **Preview** (for HTML/CSS) and **Console** (for JS/Python) |
| **Language Selector** | Dropdown to switch languages — resets editor with a starter template |
| **Clear Button** | Clears the editor content |
| **Copy Button** | Copies current editor code to clipboard |
| **Dark / Light Theme** | Toggle between VS Code-style dark theme and a clean light theme |
| **Drag-to-Resize** | Draggable divider between editor and output panes |
| **Status Bar** | Live language and cursor position display |
| **Keyboard Shortcuts** | Ctrl+Enter / Cmd+Enter to run; Ctrl+/ to toggle comments |
| **Responsive Layout** | Works on desktop and tablet — splits vertically on small screens |

---

## 📁 File Structure

```
index.html    # Main entry point — references CSS, JS, and CDN libraries
style.css     # IDE layout, dark/light theme variables, responsive styles
script.js     # IDE logic: editor init, run, theme toggle, copy, clear
README.md     # This file
```

---

## 🛠️ How to Use

1. **Open `index.html`** in any modern browser (Chrome, Firefox, Edge, Safari).
   - Works via `file://` URL or served through GitHub Pages / any static host.
2. **Select a language** from the dropdown in the toolbar.
3. **Write your code** in the editor pane (left/top).
4. **Click Run** (or press `Ctrl+Enter`) to execute.
5. **View the output** in the Preview or Console tab (right/bottom).

> **Python note:** Python execution is powered by [Skulpt](https://skulpt.org/), which supports Python 3 syntax for common operations. Network access from Python is not available in-browser.

---

## Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl+Enter` / `Cmd+Enter` | Run code |
| `Ctrl+/` | Toggle line comment |
| `Tab` | Indent (2 spaces) |

---

## Tech Stack

- **[CodeMirror 5](https://codemirror.net/)** — code editor engine (CDN)
- **[Skulpt](https://skulpt.org/)** — Python interpreter in JavaScript (CDN)
- **[Fira Code](https://fonts.google.com/specimen/Fira+Code)** — monospace editor font (Google Fonts)
- Pure **HTML5 / CSS3 / Vanilla JavaScript** — zero dependencies, no build step

---

## Security

- JavaScript code runs in a sandboxed `<iframe sandbox="allow-scripts">` to prevent access to the parent page.
- No user code is sent to any server — all execution is local.

---

## License

MIT — free to use and modify.
