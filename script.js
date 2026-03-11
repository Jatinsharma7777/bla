/* ============================================================
   CodeLab IDE — Script
   ============================================================ */

(function () {
  'use strict';

  /* ── Language definitions ─────────────────────────────────── */
  const LANGUAGES = {
    html: {
      label: 'HTML',
      cm: 'htmlmixed',
      template: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Hello World</title>
  <style>
    body {
      font-family: sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      height: 100vh;
      margin: 0;
      background: #f0f4f8;
    }
    h1 { color: #007acc; }
  </style>
</head>
<body>
  <h1>Hello, World! 🌍</h1>
  <p>Edit this code and click <strong>Run</strong> to see your changes.</p>
</body>
</html>`,
    },

    css: {
      label: 'CSS',
      cm: 'css',
      template: `/* CSS Preview — wraps your styles in a demo page */
body {
  font-family: sans-serif;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 2rem 3rem;
  box-shadow: 0 20px 60px rgba(0,0,0,0.3);
  text-align: center;
}

.card h2 {
  color: #333;
  margin-bottom: 0.5rem;
}

.card p { color: #666; }`,
    },

    javascript: {
      label: 'JavaScript',
      cm: 'javascript',
      template: `// JavaScript — output appears in the Console tab below
console.log("Hello, World! 🚀");

// Try some JS
const numbers = [1, 2, 3, 4, 5];
const doubled = numbers.map(n => n * 2);
console.log("Doubled:", doubled);

function greet(name) {
  return \`Hello, \${name}!\`;
}

console.log(greet("CodeLab"));`,
    },

    python: {
      label: 'Python',
      cm: 'python',
      template: `# Python — powered by Skulpt (runs in-browser)
print("Hello, World! 🐍")

# Basic operations
numbers = [1, 2, 3, 4, 5]
doubled = [n * 2 for n in numbers]
print("Doubled:", doubled)

def greet(name):
    return f"Hello, {name}!"

print(greet("CodeLab"))`,
    },
  };

  /* ── State ─────────────────────────────────────────────────── */
  let currentLang = 'html';
  let editor = null;
  let isDark = true;
  let isRunning = false;

  /* ── DOM refs ──────────────────────────────────────────────── */
  const $ = id => document.getElementById(id);

  const langSelect    = $('language-select');
  const runBtn        = $('run-btn');
  const clearBtn      = $('clear-btn');
  const copyBtn       = $('copy-btn');
  const themeBtn      = $('theme-btn');
  const langBadge     = $('lang-badge');
  const previewFrame  = $('preview-frame');
  const consoleOutput = $('console-output');
  const pythonOutput  = $('python-output');
  const placeholder   = $('output-placeholder');
  const tabPreview    = $('tab-preview');
  const tabConsole    = $('tab-console');
  const statusLang    = $('status-lang');
  const statusCursor  = $('status-cursor');
  const toast         = $('toast');

  /* ── Initialize CodeMirror ─────────────────────────────────── */
  function initEditor() {
    editor = CodeMirror(document.getElementById('editor-wrapper'), {
      value: LANGUAGES[currentLang].template,
      mode: LANGUAGES[currentLang].cm,
      theme: 'dracula',
      lineNumbers: true,
      indentUnit: 2,
      tabSize: 2,
      indentWithTabs: false,
      lineWrapping: false,
      autofocus: true,
      autoCloseBrackets: true,
      matchBrackets: true,
      extraKeys: {
        'Ctrl-Enter': runCode,
        'Cmd-Enter':  runCode,
        'Ctrl-/':     'toggleComment',
        Tab: cm => {
          if (cm.somethingSelected()) {
            cm.indentSelection('add');
          } else {
            cm.replaceSelection('  ', 'end');
          }
        },
      },
    });

    editor.on('cursorActivity', () => {
      const cur = editor.getCursor();
      statusCursor.textContent = `Ln ${cur.line + 1}, Col ${cur.ch + 1}`;
    });
  }

  /* ── Language switch ────────────────────────────────────────── */
  function switchLanguage(lang) {
    if (!LANGUAGES[lang]) return;
    currentLang = lang;

    editor.setOption('mode', LANGUAGES[lang].cm);
    editor.setValue(LANGUAGES[lang].template);

    langBadge.textContent = LANGUAGES[lang].label;
    statusLang.textContent = LANGUAGES[lang].label;

    // Reset output
    resetOutput();
  }

  /* ── Run code ───────────────────────────────────────────────── */
  function runCode() {
    if (isRunning) return;
    const code = editor.getValue();

    if (currentLang === 'html') {
      runHTML(code);
    } else if (currentLang === 'css') {
      runCSS(code);
    } else if (currentLang === 'javascript') {
      runJS(code);
    } else if (currentLang === 'python') {
      runPython(code);
    }
  }

  /* HTML run */
  function runHTML(code) {
    showTab('preview');
    hidePlaceholder();
    previewFrame.srcdoc = code;
  }

  /* CSS run — wrap in a demo page */
  function runCSS(code) {
    showTab('preview');
    hidePlaceholder();
    previewFrame.srcdoc = `<!DOCTYPE html>
<html>
<head>
<style>${code}</style>
</head>
<body>
  <div class="card">
    <h2>CSS Preview</h2>
    <p>Your styles are applied to this page.</p>
    <button>Sample Button</button>
  </div>
</body>
</html>`;
  }

  /* JS run — capture console in iframe */
  function runJS(code) {
    showTab('console');
    hidePlaceholder();
    consoleOutput.innerHTML = '';

    /* Build a sandboxed HTML page that captures console output
       and sends messages back via postMessage */
    const sandboxHTML = `<!DOCTYPE html>
<html>
<head>
<script>
(function(){
  var _log = function(type, args) {
    var msg = Array.from(args).map(function(a){
      try { return (typeof a === 'object') ? JSON.stringify(a, null, 2) : String(a); }
      catch(e) { return String(a); }
    }).join(' ');
    window.parent.postMessage({type: type, msg: msg}, '*');
  };
  console.log   = function(){ _log('log',   arguments); };
  console.error = function(){ _log('error', arguments); };
  console.warn  = function(){ _log('warn',  arguments); };
  console.info  = function(){ _log('info',  arguments); };
  window.onerror = function(msg){ window.parent.postMessage({type:'error', msg: 'Uncaught Error: '+msg}, '*'); return true; };
})();
<\/script>
</head>
<body>
<script>
try {
${code}
} catch(e) {
  console.error(e.toString());
}
<\/script>
</body>
</html>`;

    previewFrame.srcdoc = sandboxHTML;
  }

  /* Python run via Skulpt */
  function runPython(code) {
    showTab('console');
    hidePlaceholder();
    consoleOutput.innerHTML = '';

    if (typeof Sk === 'undefined') {
      appendConsole('error', 'Skulpt library not loaded. Check your internet connection.');
      return;
    }

    isRunning = true;
    runBtn.disabled = true;
    runBtn.textContent = '⏳ Running…';

    function outf(text) {
      appendConsole('log', text.replace(/\n$/, ''));
    }
    function errf(text) {
      appendConsole('error', text);
    }

    Sk.configure({
      output: outf,
      __future__: Sk.python3,
    });

    const myPromise = Sk.misceval.asyncToPromise(() =>
      Sk.importMainWithBody('<stdin>', false, code, true)
    );

    myPromise.then(() => {
      isRunning = false;
      runBtn.disabled = false;
      runBtn.innerHTML = '▶ <span>Run</span>';
    }).catch(e => {
      errf(e.toString());
      isRunning = false;
      runBtn.disabled = false;
      runBtn.innerHTML = '▶ <span>Run</span>';
    });
  }

  /* ── postMessage handler for JS console capture ─────────────── */
  window.addEventListener('message', e => {
    if (typeof e.data !== 'object' || !e.data.type) return;
    appendConsole(e.data.type, e.data.msg);
  });

  function appendConsole(type, msg) {
    if (msg == null || msg === '') return;
    const line = document.createElement('div');
    line.className = `console-line console-${type}`;

    const prefix = { log: '>', error: '✕', warn: '⚠', info: 'ℹ' }[type] || '>';
    line.textContent = `${prefix} ${msg}`;
    consoleOutput.appendChild(line);
    consoleOutput.scrollTop = consoleOutput.scrollHeight;
  }

  /* ── Tabs ────────────────────────────────────────────────────── */
  function showTab(tab) {
    if (tab === 'preview') {
      tabPreview.classList.add('active');
      tabConsole.classList.remove('active');
      previewFrame.style.display = 'block';
      consoleOutput.classList.remove('active');
      pythonOutput.classList.remove('active');
    } else {
      tabConsole.classList.add('active');
      tabPreview.classList.remove('active');
      previewFrame.style.display = 'none';
      consoleOutput.classList.add('active');
    }
  }

  /* ── Placeholder ─────────────────────────────────────────────── */
  function hidePlaceholder() {
    placeholder.classList.add('hidden');
  }

  function resetOutput() {
    placeholder.classList.remove('hidden');
    previewFrame.srcdoc = '';
    consoleOutput.innerHTML = '';
    consoleOutput.classList.remove('active');
    previewFrame.style.display = 'block';
    tabPreview.classList.add('active');
    tabConsole.classList.remove('active');
  }

  /* ── Theme toggle ────────────────────────────────────────────── */
  function toggleTheme() {
    isDark = !isDark;
    document.body.classList.toggle('light-theme', !isDark);

    const cmTheme = isDark ? 'dracula' : 'default';
    editor.setOption('theme', cmTheme);

    themeBtn.textContent = isDark ? '☀️' : '🌙';
    themeBtn.title = isDark ? 'Switch to Light Theme' : 'Switch to Dark Theme';
  }

  /* ── Copy code ───────────────────────────────────────────────── */
  function copyCode() {
    const code = editor.getValue();
    if (!code.trim()) { showToast('Editor is empty!'); return; }
    navigator.clipboard.writeText(code).then(() => {
      showToast('✅ Code copied to clipboard!');
    }).catch(() => {
      /* fallback */
      const ta = document.createElement('textarea');
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('✅ Code copied!');
    });
  }

  /* ── Clear editor ────────────────────────────────────────────── */
  function clearEditor() {
    editor.setValue('');
    editor.focus();
    resetOutput();
  }

  /* ── Toast ───────────────────────────────────────────────────── */
  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
  }

  /* ── Drag resizer ────────────────────────────────────────────── */
  function initResizer() {
    const resizer    = document.getElementById('resizer');
    const container  = document.querySelector('.ide-container');
    const editorPane = document.querySelector('.editor-pane');
    const outputPane = document.querySelector('.output-pane');

    let isResizing = false;
    let startX, startY, startW, startH;

    resizer.addEventListener('mousedown', e => {
      isResizing = true;
      resizer.classList.add('active');
      const isVertical = window.innerWidth <= 768;
      if (isVertical) {
        startY = e.clientY;
        startH = editorPane.getBoundingClientRect().height;
      } else {
        startX = e.clientX;
        startW = editorPane.getBoundingClientRect().width;
      }
      document.body.style.cursor = isVertical ? 'row-resize' : 'col-resize';
      document.body.style.userSelect = 'none';
    });

    document.addEventListener('mousemove', e => {
      if (!isResizing) return;
      const isVertical = window.innerWidth <= 768;
      const containerRect = container.getBoundingClientRect();

      if (isVertical) {
        const delta = e.clientY - startY;
        const newH  = Math.max(100, Math.min(startH + delta, containerRect.height - 100));
        editorPane.style.flex  = 'none';
        editorPane.style.height = newH + 'px';
        outputPane.style.flex  = '1 1 auto';
      } else {
        const delta = e.clientX - startX;
        const newW  = Math.max(200, Math.min(startW + delta, containerRect.width - 200));
        editorPane.style.flex  = 'none';
        editorPane.style.width  = newW + 'px';
        outputPane.style.flex  = '1 1 auto';
      }

      editor.refresh();
    });

    document.addEventListener('mouseup', () => {
      if (!isResizing) return;
      isResizing = false;
      resizer.classList.remove('active');
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    });
  }

  /* ── Event listeners ─────────────────────────────────────────── */
  function bindEvents() {
    langSelect.addEventListener('change', e => switchLanguage(e.target.value));

    runBtn.addEventListener('click', runCode);
    clearBtn.addEventListener('click', clearEditor);
    copyBtn.addEventListener('click', copyCode);
    themeBtn.addEventListener('click', toggleTheme);

    tabPreview.addEventListener('click', () => showTab('preview'));
    tabConsole.addEventListener('click', () => showTab('console'));

    // Keyboard shortcut hint
    document.addEventListener('keydown', e => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        runCode();
      }
    });
  }

  /* ── Boot ────────────────────────────────────────────────────── */
  function boot() {
    initEditor();
    bindEvents();
    initResizer();
    statusLang.textContent = LANGUAGES[currentLang].label;
  }

  // Wait for DOM
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
