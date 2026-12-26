'use strict';

(() => {
  if (window.__PROMPTCRAFT_INITIALIZED__) {
    return;
  }
  window.__PROMPTCRAFT_INITIALIZED__ = true;

  const MODES = ['Balanced', 'Detailed', 'Coding', 'Concise'];

  /**
   * Site-adapter configuration map for major web AI platforms.
   * - inputSelectors: ordered selectors for <textarea> and contenteditable editors
   * - toolbarSelectors: optional native composer action bars for direct inline mounting
   * - anchorSelectors: composer container selectors for floating pill fallback
   */
  const SITE_ADAPTERS = {
    'chatgpt.com': {
      name: 'ChatGPT',
      inputSelectors: [
        '#prompt-textarea',
        'div.ProseMirror[contenteditable="true"]',
        'textarea[data-id="root"]',
        'div[contenteditable="true"][role="textbox"]'
      ],
      toolbarSelectors: [
        '[data-testid="composer-footer-actions"]',
        'form [data-testid="composer-trailing-actions"]',
        'form div:has(> button[data-testid="send-button"])',
        'form div:has(> #composer-submit-button)'
      ],
      anchorSelectors: [
        '[data-testid="composer-background"]',
        'form .rounded-3xl',
        'form'
      ]
    },
    'chat.openai.com': {
      name: 'ChatGPT',
      inputSelectors: [
        '#prompt-textarea',
        'div.ProseMirror[contenteditable="true"]',
        'textarea[data-id="root"]',
        'div[contenteditable="true"][role="textbox"]'
      ],
      toolbarSelectors: [
        '[data-testid="composer-footer-actions"]',
        'form div:has(> button[data-testid="send-button"])'
      ],
      anchorSelectors: [
        '[data-testid="composer-background"]',
        'form'
      ]
    },
    'gemini.google.com': {
      name: 'Gemini',
      inputSelectors: [
        'rich-textarea .ql-editor[contenteditable="true"]',
        '.ql-editor[contenteditable="true"]',
        'div[contenteditable="true"][role="textbox"]'
      ],
      toolbarSelectors: [
        '.trailing-actions-wrapper',
        '.input-buttons-wrapper-bottom',
        '.input-area-container .trailing-actions'
      ],
      anchorSelectors: [
        'input-area-v2',
        '.input-area-container',
        'rich-textarea'
      ]
    },
    'claude.ai': {
      name: 'Claude',
      inputSelectors: [
        'div.ProseMirror[contenteditable="true"]',
        'fieldset div[contenteditable="true"]',
        'div[contenteditable="true"][role="textbox"]'
      ],
      toolbarSelectors: [
        'fieldset div:has(> button[aria-label*="Send"])',
        'div:has(> button[aria-label*="Send message"])'
      ],
      anchorSelectors: [
        'fieldset',
        'form'
      ]
    },
    'www.perplexity.ai': {
      name: 'Perplexity',
      inputSelectors: [
        '#ask-input',
        'div[contenteditable="true"][role="textbox"]',
        'textarea[placeholder]',
        'textarea'
      ],
      toolbarSelectors: [
        'div:has(> button[aria-label="Submit"])',
        'form div:has(> button[type="submit"])'
      ],
      anchorSelectors: [
        'form',
        'div:has(> textarea)'
      ]
    },
    'perplexity.ai': {
      name: 'Perplexity',
      inputSelectors: [
        '#ask-input',
        'div[contenteditable="true"][role="textbox"]',
        'textarea[placeholder]',
        'textarea'
      ],
      toolbarSelectors: [
        'div:has(> button[aria-label="Submit"])'
      ],
      anchorSelectors: ['form']
    },
    'copilot.microsoft.com': {
      name: 'Copilot',
      inputSelectors: [
        '#userInput',
        'textarea[data-testid="composer-input"]',
        'textarea[placeholder]',
        'div[contenteditable="true"][role="textbox"]'
      ],
      toolbarSelectors: [
        'div:has(> button[data-testid="submit-button"])',
        'div:has(> button[aria-label*="Submit"])'
      ],
      anchorSelectors: [
        '[data-testid="composer-container"]',
        'form'
      ]
    },
    'chat.deepseek.com': {
      name: 'DeepSeek',
      inputSelectors: [
        '#chat-input',
        'textarea[placeholder]',
        'textarea'
      ],
      toolbarSelectors: [],
      anchorSelectors: [
        'div:has(> #chat-input)',
        'form'
      ]
    },
    'grok.com': {
      name: 'Grok',
      inputSelectors: [
        'textarea[aria-label*="Ask"]',
        'div.ProseMirror[contenteditable="true"]',
        'textarea',
        'div[contenteditable="true"][role="textbox"]'
      ],
      toolbarSelectors: [
        'form div:has(> button[type="submit"])'
      ],
      anchorSelectors: ['form']
    },
    'x.com': {
      name: 'Grok',
      inputSelectors: [
        'textarea[placeholder*="Ask"]',
        'textarea[data-testid*="grok"]',
        'textarea',
        'div[contenteditable="true"][role="textbox"]'
      ],
      toolbarSelectors: [],
      anchorSelectors: ['form']
    },
    'chat.mistral.ai': {
      name: 'Le Chat',
      inputSelectors: [
        'div.ProseMirror[contenteditable="true"]',
        'textarea[placeholder]',
        'textarea',
        'div[contenteditable="true"][role="textbox"]'
      ],
      toolbarSelectors: [
        'form div:has(> button[type="submit"])'
      ],
      anchorSelectors: ['form']
    },
    'poe.com': {
      name: 'Poe',
      inputSelectors: [
        'textarea[class*="GrowingTextArea"]',
        'textarea[placeholder]',
        'textarea'
      ],
      toolbarSelectors: [
        'div:has(> button[class*="SendButton"])'
      ],
      anchorSelectors: ['form']
    },
    'www.meta.ai': {
      name: 'Meta AI',
      inputSelectors: [
        'div[contenteditable="true"][role="textbox"]',
        'textarea[placeholder]',
        'textarea'
      ],
      toolbarSelectors: [],
      anchorSelectors: ['form']
    },
    'chat.qwen.ai': {
      name: 'Qwen',
      inputSelectors: [
        '#chat-input',
        'textarea[placeholder]',
        'textarea',
        'div[contenteditable="true"][role="textbox"]'
      ],
      toolbarSelectors: [],
      anchorSelectors: ['form']
    },
    'aistudio.google.com': {
      name: 'AI Studio',
      inputSelectors: [
        'textarea[aria-label*="Type something"]',
        'textarea[aria-label*="prompt"]',
        'ms-autosize-textarea textarea',
        'textarea'
      ],
      toolbarSelectors: [],
      anchorSelectors: [
        'ms-prompt-input-wrapper',
        '.prompt-input-wrapper',
        'form'
      ]
    },
    'huggingface.co': {
      name: 'HuggingChat',
      inputSelectors: [
        'textarea[placeholder]',
        'textarea'
      ],
      toolbarSelectors: [
        'form div:has(> button[type="submit"])'
      ],
      anchorSelectors: ['form']
    },
    'openrouter.ai': {
      name: 'OpenRouter',
      inputSelectors: [
        'textarea[placeholder]',
        'textarea'
      ],
      toolbarSelectors: [],
      anchorSelectors: ['form']
    }
  };

  const DEFAULT_ADAPTER = {
    name: 'AI Chat',
    inputSelectors: [
      'textarea',
      'div.ProseMirror[contenteditable="true"]',
      'div[contenteditable="true"][role="textbox"]',
      '[contenteditable="true"]'
    ],
    toolbarSelectors: [],
    anchorSelectors: ['form']
  };

  const hostAdapter = SITE_ADAPTERS[window.location.hostname] || DEFAULT_ADAPTER;

  // Extension state
  let inlineEnabled = true;
  let currentMode = 'Balanced';
  let activeInput = null;
  let mountMode = 'floating'; // 'inline' | 'floating'
  let mountedToolbarEl = null;
  let isEnhancing = false;
  let undoState = null; // { inputEl, previousText, enhancedText, timerId }
  let positionRafId = null;
  let mutationTimer = null;
  let resizeObserver = null;
  let menuOpen = false;

  // Shadow DOM references
  let widgetHost = null;
  let widgetShadow = null;
  let barEl = null;
  let enhanceBtn = null;
  let modeToggleBtn = null;
  let modeMenuEl = null;
  let undoBtn = null;
  let toastHost = null;
  let toastShadow = null;
  let toastContainer = null;

  /* ------------------------------------------------------------------
   * Theme & Visibility Helpers
   * ------------------------------------------------------------------ */

  function isPageDark() {
    try {
      const htmlClass = (document.documentElement.className || '').toLowerCase();
      const htmlTheme = (document.documentElement.getAttribute('data-theme') || '').toLowerCase();
      if (htmlClass.includes('dark') || htmlTheme === 'dark') return true;
      if (htmlClass.includes('light') || htmlTheme === 'light') return false;

      const bg = window.getComputedStyle(document.body).backgroundColor;
      const match = bg && bg.match(/\d+/g);
      if (match && match.length >= 3) {
        const [r, g, b] = match.map(Number);
        const alpha = match.length >= 4 ? Number(match[3]) : 1;
        if (alpha > 0) {
          const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
          return luminance < 0.5;
        }
      }
    } catch {
      // Fallback to media query
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width < 36 || rect.height < 16) return false;
    const style = window.getComputedStyle(el);
    return style.visibility !== 'hidden' && style.display !== 'none' && style.opacity !== '0';
  }

  /* ------------------------------------------------------------------
   * Shadow DOM Widget Builder (Supports Both Inline & Floating Mounts)
   * ------------------------------------------------------------------ */

  function buildWidgetDOM() {
    widgetHost = document.createElement('div');
    widgetShadow = widgetHost.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent = `
      :host {
        all: initial;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      }
      .pc-bar {
        position: relative;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        pointer-events: auto;
      }
      .pc-bar.pc-hidden {
        display: none;
      }
      .pc-split {
        display: inline-flex;
        align-items: center;
        border-radius: 999px;
        border: 1px solid rgba(99, 102, 241, 0.38);
        background: rgba(255, 255, 255, 0.96);
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.12);
        backdrop-filter: blur(8px);
        -webkit-backdrop-filter: blur(8px);
        overflow: visible;
      }
      .pc-bar.pc-dark .pc-split {
        background: rgba(24, 24, 27, 0.94);
        border-color: rgba(129, 140, 248, 0.42);
        box-shadow: 0 2px 10px rgba(0, 0, 0, 0.38);
      }
      .pc-btn {
        appearance: none;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        height: 28px;
        padding: 0 10px;
        border: 0;
        border-radius: 999px 0 0 999px;
        background: transparent;
        color: #4338ca;
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        line-height: 1;
        letter-spacing: -0.01em;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease;
        user-select: none;
        white-space: nowrap;
      }
      .pc-bar.pc-dark .pc-btn {
        color: #c7d2fe;
      }
      .pc-btn:hover:not(:disabled) {
        background: #4f46e5;
        color: #ffffff;
      }
      .pc-btn:disabled {
        opacity: 0.78;
        cursor: wait;
      }
      .pc-caret {
        appearance: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        height: 28px;
        padding: 0 7px 0 5px;
        border: 0;
        border-left: 1px solid rgba(99, 102, 241, 0.22);
        border-radius: 0 999px 999px 0;
        background: transparent;
        color: #4338ca;
        font-size: 10px;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease;
      }
      .pc-bar.pc-dark .pc-caret {
        color: #c7d2fe;
        border-left-color: rgba(129, 140, 248, 0.25);
      }
      .pc-caret:hover {
        background: rgba(79, 70, 229, 0.14);
      }
      .pc-btn-undo {
        appearance: none;
        display: inline-flex;
        align-items: center;
        gap: 4px;
        height: 28px;
        padding: 0 9px;
        border-radius: 999px;
        border: 1px solid rgba(148, 163, 184, 0.45);
        background: rgba(255, 255, 255, 0.96);
        color: #475569;
        font-family: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.1);
        transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
        user-select: none;
        white-space: nowrap;
      }
      .pc-bar.pc-dark .pc-btn-undo {
        background: rgba(24, 24, 27, 0.94);
        color: #cbd5e1;
        border-color: rgba(148, 163, 184, 0.35);
      }
      .pc-btn-undo:hover {
        background: #334155;
        color: #ffffff;
        border-color: #334155;
      }
      .pc-menu {
        position: absolute;
        bottom: calc(100% + 6px);
        right: 0;
        min-width: 132px;
        padding: 4px;
        border-radius: 10px;
        border: 1px solid #e2e8f0;
        background: #ffffff;
        box-shadow: 0 10px 24px rgba(15, 23, 42, 0.18);
        display: flex;
        flex-direction: column;
        gap: 2px;
        z-index: 30;
      }
      .pc-bar.pc-dark .pc-menu {
        background: #18181b;
        border-color: #27272a;
        box-shadow: 0 10px 26px rgba(0, 0, 0, 0.48);
      }
      .pc-menu-item {
        appearance: none;
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        padding: 6px 9px;
        border: 0;
        border-radius: 7px;
        background: transparent;
        color: #334155;
        font-family: inherit;
        font-size: 12px;
        font-weight: 500;
        text-align: left;
        cursor: pointer;
      }
      .pc-bar.pc-dark .pc-menu-item {
        color: #e2e8f0;
      }
      .pc-menu-item:hover {
        background: rgba(99, 102, 241, 0.12);
        color: #4f46e5;
      }
      .pc-bar.pc-dark .pc-menu-item:hover {
        color: #c7d2fe;
      }
      .pc-menu-item.pc-active {
        background: rgba(99, 102, 241, 0.16);
        color: #4338ca;
        font-weight: 700;
      }
      .pc-bar.pc-dark .pc-menu-item.pc-active {
        color: #c7d2fe;
      }
      .pc-hidden {
        display: none !important;
      }
      .pc-spinner {
        width: 12px;
        height: 12px;
        border: 2px solid currentColor;
        border-top-color: transparent;
        border-radius: 50%;
        display: inline-block;
        animation: pc-spin 0.7s linear infinite;
      }
      @keyframes pc-spin {
        to { transform: rotate(360deg); }
      }
    `;

    barEl = document.createElement('div');
    barEl.className = 'pc-bar pc-hidden';

    undoBtn = document.createElement('button');
    undoBtn.type = 'button';
    undoBtn.className = 'pc-btn-undo pc-hidden';
    undoBtn.title = 'Restore original prompt (Ctrl+Z)';
    undoBtn.textContent = '↩ Undo';
    undoBtn.addEventListener('mousedown', (e) => e.preventDefault());
    undoBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      performUndo();
    });

    const split = document.createElement('div');
    split.className = 'pc-split';

    enhanceBtn = document.createElement('button');
    enhanceBtn.type = 'button';
    enhanceBtn.className = 'pc-btn';
    enhanceBtn.title = `Enhance prompt (${currentMode} mode · Alt+E)`;
    enhanceBtn.innerHTML = '<span aria-hidden="true">✨</span><span>Enhance</span>';
    enhanceBtn.addEventListener('mousedown', (e) => e.preventDefault());
    enhanceBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      closeModeMenu();
      handleEnhanceClick();
    });

    modeToggleBtn = document.createElement('button');
    modeToggleBtn.type = 'button';
    modeToggleBtn.className = 'pc-caret';
    modeToggleBtn.title = 'Select enhancement mode';
    modeToggleBtn.setAttribute('aria-label', 'Select enhancement mode');
    modeToggleBtn.textContent = '▾';
    modeToggleBtn.addEventListener('mousedown', (e) => e.preventDefault());
    modeToggleBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleModeMenu();
    });

    modeMenuEl = document.createElement('div');
    modeMenuEl.className = 'pc-menu pc-hidden';
    modeMenuEl.setAttribute('role', 'menu');
    renderModeMenu();

    split.appendChild(enhanceBtn);
    split.appendChild(modeToggleBtn);

    barEl.appendChild(undoBtn);
    barEl.appendChild(split);
    barEl.appendChild(modeMenuEl);

    widgetShadow.appendChild(style);
    widgetShadow.appendChild(barEl);
  }

  function renderModeMenu() {
    if (!modeMenuEl) return;
    modeMenuEl.innerHTML = '';
    MODES.forEach((mode) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = `pc-menu-item${mode === currentMode ? ' pc-active' : ''}`;
      item.setAttribute('role', 'menuitemradio');
      item.setAttribute('aria-checked', String(mode === currentMode));
      item.innerHTML = `<span>${mode}</span><span>${mode === currentMode ? '✓' : ''}</span>`;
      item.addEventListener('mousedown', (e) => e.preventDefault());
      item.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        currentMode = mode;
        renderModeMenu();
        updateEnhanceTooltip();
        closeModeMenu();
        try {
          await chrome.storage.local.set({ defaultMode: mode });
        } catch {
          // Ignore storage errors
        }
        showToast(`PromptCraft mode: ${mode}`, 'info', 2000);
      });
      modeMenuEl.appendChild(item);
    });
  }

  function updateEnhanceTooltip() {
    if (enhanceBtn) {
      enhanceBtn.title = `Enhance prompt (${currentMode} mode · Alt+E)`;
    }
  }

  function toggleModeMenu() {
    if (!modeMenuEl) return;
    menuOpen = !menuOpen;
    modeMenuEl.classList.toggle('pc-hidden', !menuOpen);
  }

  function closeModeMenu() {
    menuOpen = false;
    if (modeMenuEl) {
      modeMenuEl.classList.add('pc-hidden');
    }
  }

  function ensureWidgetMounted(inputEl) {
    if (!widgetHost) {
      buildWidgetDOM();
    }

    // Try native inline toolbar mounting first if adapter specifies a toolbar container
    const nativeToolbar = findNativeToolbar(inputEl);
    if (nativeToolbar) {
      if (mountMode !== 'inline' || mountedToolbarEl !== nativeToolbar || !nativeToolbar.contains(widgetHost)) {
        mountMode = 'inline';
        mountedToolbarEl = nativeToolbar;
        widgetHost.id = '';
        widgetHost.className = 'promptcraft-inline-host';
        widgetHost.style.top = '';
        widgetHost.style.left = '';
        // Insert before the last child (usually the Send button) so it sits cleanly inline
        if (nativeToolbar.lastElementChild) {
          nativeToolbar.insertBefore(widgetHost, nativeToolbar.lastElementChild);
        } else {
          nativeToolbar.appendChild(widgetHost);
        }
      }
      return;
    }

    // Resilient floating fallback anchored cleanly to the composer box
    if (mountMode !== 'floating' || !document.documentElement.contains(widgetHost)) {
      mountMode = 'floating';
      mountedToolbarEl = null;
      widgetHost.className = '';
      widgetHost.id = 'promptcraft-floating-host';
      document.documentElement.appendChild(widgetHost);
    }
  }

  /* ------------------------------------------------------------------
   * Toast Notifications (Shadow DOM)
   * ------------------------------------------------------------------ */

  function ensureToastUI() {
    if (toastHost && document.documentElement.contains(toastHost)) {
      return;
    }

    toastHost = document.createElement('div');
    toastHost.id = 'promptcraft-toast-host';
    toastShadow = toastHost.attachShadow({ mode: 'open' });

    const style = document.createElement('style');
    style.textContent = `
      :host {
        all: initial;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      }
      .pc-toast-stack {
        display: flex;
        flex-direction: column;
        gap: 8px;
        align-items: flex-end;
        pointer-events: none;
      }
      .pc-toast {
        pointer-events: auto;
        display: flex;
        align-items: flex-start;
        gap: 10px;
        max-width: 340px;
        padding: 11px 14px;
        border-radius: 12px;
        font-size: 13px;
        line-height: 1.45;
        color: #f8fafc;
        background: #18181b;
        border: 1px solid rgba(255, 255, 255, 0.12);
        box-shadow: 0 10px 28px rgba(0, 0, 0, 0.34);
        animation: pc-toast-in 0.2s ease-out;
      }
      .pc-toast.pc-error {
        border-color: rgba(248, 113, 113, 0.45);
        background: #2a1215;
        color: #fecaca;
      }
      .pc-toast.pc-success {
        border-color: rgba(52, 211, 153, 0.45);
        background: #0d261e;
        color: #a7f3d0;
      }
      .pc-toast-close {
        appearance: none;
        border: 0;
        background: transparent;
        color: inherit;
        opacity: 0.72;
        font-size: 15px;
        line-height: 1;
        cursor: pointer;
        padding: 0 2px;
        margin-left: auto;
      }
      .pc-toast-close:hover {
        opacity: 1;
      }
      @keyframes pc-toast-in {
        from { opacity: 0; transform: translateY(8px) scale(0.98); }
        to { opacity: 1; transform: translateY(0) scale(1); }
      }
    `;

    toastContainer = document.createElement('div');
    toastContainer.className = 'pc-toast-stack';
    toastShadow.appendChild(style);
    toastShadow.appendChild(toastContainer);
    document.documentElement.appendChild(toastHost);
  }

  function showToast(message, variant = 'info', durationMs = 4500) {
    ensureToastUI();
    const toast = document.createElement('div');
    toast.className = `pc-toast pc-${variant}`;
    toast.setAttribute('role', 'status');

    const textEl = document.createElement('span');
    textEl.textContent = message;

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'pc-toast-close';
    closeBtn.setAttribute('aria-label', 'Dismiss notification');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', () => toast.remove());

    toast.appendChild(textEl);
    toast.appendChild(closeBtn);
    toastContainer.appendChild(toast);

    setTimeout(() => {
      if (toast.isConnected) {
        toast.remove();
      }
    }, durationMs);
  }

  /* ------------------------------------------------------------------
   * Input & Native Toolbar Detection
   * ------------------------------------------------------------------ */

  function findChatInput() {
    // 1. Try platform-specific selectors first
    for (const selector of hostAdapter.inputSelectors) {
      try {
        const candidates = document.querySelectorAll(selector);
        for (const el of candidates) {
          if (isElementVisible(el)) {
            return el;
          }
        }
      } catch {
        // Ignore unsupported selectors
      }
    }

    // 2. Smart generic fallback: largest visible textarea or contenteditable textbox
    const generic = document.querySelectorAll(
      'textarea:not([readonly]):not([disabled]), div[contenteditable="true"][role="textbox"], div.ProseMirror[contenteditable="true"]'
    );
    let best = null;
    let bestScore = 0;
    for (const el of generic) {
      if (!isElementVisible(el)) continue;
      const rect = el.getBoundingClientRect();
      // Prefer wider inputs situated in the main chat area
      const score = rect.width * Math.min(rect.height, 140);
      if (score > bestScore) {
        bestScore = score;
        best = el;
      }
    }
    return best;
  }

  function findNativeToolbar(inputEl) {
    if (!inputEl || !hostAdapter.toolbarSelectors || hostAdapter.toolbarSelectors.length === 0) {
      return null;
    }

    const composerRoot = inputEl.closest('form, fieldset, input-area-v2, .input-area-container') || document;
    for (const selector of hostAdapter.toolbarSelectors) {
      try {
        const el = composerRoot.querySelector(selector) || document.querySelector(selector);
        if (el && isElementVisible(el) && !el.contains(inputEl)) {
          const rect = el.getBoundingClientRect();
          // Ensure it's a compact horizontal action bar, not a huge wrapper
          if (rect.height > 18 && rect.height <= 68 && rect.width >= 32) {
            return el;
          }
        }
      } catch {
        // Ignore unsupported :has() or invalid selector
      }
    }
    return null;
  }

  function findAnchorRect(inputEl) {
    let bestEl = inputEl;
    if (hostAdapter.anchorSelectors) {
      for (const selector of hostAdapter.anchorSelectors) {
        try {
          const ancestor = inputEl.closest(selector);
          if (ancestor && isElementVisible(ancestor)) {
            const rect = ancestor.getBoundingClientRect();
            if (rect.height > 0 && rect.height < window.innerHeight * 0.55) {
              bestEl = ancestor;
              break;
            }
          }
        } catch {
          // Ignore invalid selector
        }
      }
    }
    return bestEl.getBoundingClientRect();
  }

  /* ------------------------------------------------------------------
   * Reading & Framework-Safe Writing (React, ProseMirror, Quill, Lexical)
   * ------------------------------------------------------------------ */

  function readInputText(el) {
    if (!el) return '';
    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      return el.value || '';
    }
    return (el.innerText || el.textContent || '').replace(/\u200B/g, '');
  }

  function writeInputText(el, newText) {
    if (!el) return;
    el.focus();

    if (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT') {
      const proto =
        el.tagName === 'TEXTAREA'
          ? window.HTMLTextAreaElement.prototype
          : window.HTMLInputElement.prototype;
      const valueSetter = Object.getOwnPropertyDescriptor(proto, 'value')?.set;

      el.select();
      let insertedViaCommand = false;
      try {
        insertedViaCommand = document.execCommand('insertText', false, newText);
      } catch {
        insertedViaCommand = false;
      }

      if (!insertedViaCommand || el.value !== newText) {
        if (valueSetter) {
          valueSetter.call(el, newText);
        } else {
          el.value = newText;
        }
      }

      el.dispatchEvent(new InputEvent('input', {
        bubbles: true,
        cancelable: true,
        inputType: 'insertText',
        data: newText
      }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: ' ' }));
      return;
    }

    // Contenteditable editors (ProseMirror, Quill, Lexical, Slate)
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(el);
    selection.removeAllRanges();
    selection.addRange(range);

    let insertedViaCommand = false;
    try {
      insertedViaCommand = document.execCommand('insertText', false, newText);
    } catch {
      insertedViaCommand = false;
    }

    const currentAfterCommand = readInputText(el).trim();
    if (!insertedViaCommand || currentAfterCommand !== newText.trim()) {
      el.innerHTML = '';
      const lines = newText.split('\n');
      lines.forEach((line) => {
        const p = document.createElement('p');
        if (line.length === 0) {
          p.appendChild(document.createElement('br'));
        } else {
          p.textContent = line;
        }
        el.appendChild(p);
      });
    }

    el.dispatchEvent(new InputEvent('input', {
      bubbles: true,
      cancelable: true,
      inputType: 'insertText',
      data: newText
    }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: ' ' }));
  }

  /* ------------------------------------------------------------------
   * Layout Positioning & Visibility Sync
   * ------------------------------------------------------------------ */

  function updateWidgetState() {
    positionRafId = null;
    if (!widgetHost || !barEl) return;

    if (!inlineEnabled || !activeInput || !isElementVisible(activeInput)) {
      barEl.classList.add('pc-hidden');
      closeModeMenu();
      return;
    }

    barEl.classList.toggle('pc-dark', isPageDark());
    barEl.classList.remove('pc-hidden');

    if (mountMode === 'inline') {
      // Inline mounted directly inside the platform toolbar — no fixed coordinates needed
      return;
    }

    // Floating fallback positioned cleanly above the right corner of the composer
    const rect = findAnchorRect(activeInput);
    if (rect.width < 36 || rect.bottom < 0 || rect.top > window.innerHeight) {
      barEl.classList.add('pc-hidden');
      return;
    }

    const toolbarWidth = barEl.offsetWidth || 112;
    const toolbarHeight = barEl.offsetHeight || 28;
    const top = Math.max(8, rect.top - toolbarHeight - 6);
    const left = Math.max(8, Math.min(window.innerWidth - toolbarWidth - 12, rect.right - toolbarWidth));

    widgetHost.style.top = `${Math.round(top)}px`;
    widgetHost.style.left = `${Math.round(left)}px`;
  }

  function schedulePositionUpdate() {
    if (positionRafId === null) {
      positionRafId = window.requestAnimationFrame(updateWidgetState);
    }
  }

  function attachToInput(inputEl) {
    if (!inlineEnabled || !inputEl) {
      if (resizeObserver && activeInput) {
        try { resizeObserver.unobserve(activeInput); } catch { /* ignore */ }
      }
      activeInput = null;
      if (barEl) barEl.classList.add('pc-hidden');
      return;
    }

    const changed = activeInput !== inputEl;
    if (changed && resizeObserver && activeInput) {
      try { resizeObserver.unobserve(activeInput); } catch { /* ignore */ }
    }

    activeInput = inputEl;
    ensureWidgetMounted(activeInput);

    if (changed) {
      if (!resizeObserver && typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => schedulePositionUpdate());
      }
      if (resizeObserver) {
        resizeObserver.observe(activeInput);
      }
    }
    schedulePositionUpdate();
  }

  function scanForInput() {
    if (!inlineEnabled) {
      attachToInput(null);
      return;
    }
    const found = findChatInput();
    attachToInput(found);
  }

  /* ------------------------------------------------------------------
   * Enhance & Undo Actions
   * ------------------------------------------------------------------ */

  function setLoadingState(loading) {
    isEnhancing = loading;
    if (!enhanceBtn) return;
    enhanceBtn.disabled = loading;
    if (loading) {
      enhanceBtn.innerHTML = '<span class="pc-spinner" aria-hidden="true"></span><span>Enhancing…</span>';
    } else {
      enhanceBtn.innerHTML = '<span aria-hidden="true">✨</span><span>Enhance</span>';
    }
    schedulePositionUpdate();
  }

  function clearUndoState() {
    if (undoState && undoState.timerId) {
      clearTimeout(undoState.timerId);
    }
    undoState = null;
    if (undoBtn) {
      undoBtn.classList.add('pc-hidden');
    }
    schedulePositionUpdate();
  }

  function showUndoOption(inputEl, previousText, enhancedText) {
    clearUndoState();
    const timerId = setTimeout(() => {
      clearUndoState();
    }, 20000);
    undoState = { inputEl, previousText, enhancedText, timerId };
    if (undoBtn) {
      undoBtn.classList.remove('pc-hidden');
    }
    schedulePositionUpdate();
  }

  function performUndo() {
    if (!undoState || !undoState.inputEl || !undoState.inputEl.isConnected) {
      clearUndoState();
      return;
    }
    writeInputText(undoState.inputEl, undoState.previousText);
    clearUndoState();
    showToast('Original prompt restored.', 'info', 2500);
  }

  async function handleEnhanceClick() {
    if (isEnhancing) return;

    const targetInput = activeInput && activeInput.isConnected ? activeInput : findChatInput();
    if (!targetInput) {
      showToast(`Could not locate an active chat input on ${hostAdapter.name}.`, 'error');
      return;
    }

    const originalText = readInputText(targetInput).trim();
    if (!originalText) {
      showToast('Type a prompt first, then click Enhance (or press Alt+E).', 'info', 3000);
      targetInput.focus();
      return;
    }

    setLoadingState(true);
    try {
      const response = await chrome.runtime.sendMessage({
        type: 'ENHANCE_PROMPT',
        prompt: originalText,
        mode: currentMode
      });

      if (!response || !response.ok) {
        const errorMsg =
          response?.error || 'Failed to enhance prompt. Please check your PromptCraft settings.';
        showToast(errorMsg, 'error', 5500);
        return;
      }

      writeInputText(targetInput, response.enhancedPrompt);
      showUndoOption(targetInput, originalText, response.enhancedPrompt);
      showToast(`Prompt enhanced (${response.mode || currentMode} mode).`, 'success', 2800);
    } catch {
      showToast('PromptCraft connection interrupted. Reload the page and try again.', 'error');
    } finally {
      setLoadingState(false);
    }
  }

  /* ------------------------------------------------------------------
   * Keyboard Shortcuts (Alt+E to Enhance, Ctrl+Z / Cmd+Z to Undo)
   * ------------------------------------------------------------------ */

  document.addEventListener('keydown', (e) => {
    // Alt+E (Option+E) inside an active AI chat input triggers Enhance
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.key.toLowerCase() === 'e') {
      const target = activeInput && activeInput.isConnected ? activeInput : findChatInput();
      if (target && (document.activeElement === target || target.contains(document.activeElement))) {
        e.preventDefault();
        handleEnhanceClick();
        return;
      }
    }

    // Ctrl+Z / Cmd+Z fallback restore
    if (!undoState || !activeInput) return;
    const isUndoKey = (e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === 'z';
    if (!isUndoKey) return;
    if (document.activeElement !== undoState.inputEl && !undoState.inputEl.contains(document.activeElement)) {
      return;
    }
    const current = readInputText(undoState.inputEl).trim();
    if (current === undoState.enhancedText.trim()) {
      e.preventDefault();
      performUndo();
    }
  }, true);

  // Close mode dropdown on outside click
  document.addEventListener('click', (e) => {
    if (menuOpen && widgetHost && !widgetHost.contains(e.target)) {
      closeModeMenu();
    }
  });

  /* ------------------------------------------------------------------
   * Settings Sync & Resilient SPA Observers
   * ------------------------------------------------------------------ */

  async function loadSettings() {
    try {
      const data = await chrome.storage.local.get(['inlineButtonEnabled', 'defaultMode']);
      inlineEnabled = data.inlineButtonEnabled !== false;
      currentMode = data.defaultMode || 'Balanced';
      renderModeMenu();
      updateEnhanceTooltip();
    } catch {
      inlineEnabled = true;
      currentMode = 'Balanced';
    }
    scanForInput();
  }

  chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') return;
    if (changes.inlineButtonEnabled) {
      inlineEnabled = changes.inlineButtonEnabled.newValue !== false;
      scanForInput();
    }
    if (changes.defaultMode) {
      currentMode = changes.defaultMode.newValue || 'Balanced';
      renderModeMenu();
      updateEnhanceTooltip();
    }
  });

  const observer = new MutationObserver(() => {
    if (mutationTimer) clearTimeout(mutationTimer);
    mutationTimer = setTimeout(() => {
      scanForInput();
    }, 220);
  });

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });

  // Periodic lightweight self-heal in case an SPA re-renders and detaches the inline node
  setInterval(() => {
    if (!inlineEnabled) return;
    if (!activeInput || !activeInput.isConnected || !widgetHost || !widgetHost.isConnected) {
      scanForInput();
    }
  }, 1500);

  window.addEventListener('resize', schedulePositionUpdate, { passive: true });
  window.addEventListener('scroll', schedulePositionUpdate, { passive: true, capture: true });
  window.addEventListener('popstate', () => setTimeout(scanForInput, 300));
  document.addEventListener('focusin', (e) => {
    const target = e.target;
    if (!target || !inlineEnabled) return;
    if (hostAdapter.inputSelectors.some((sel) => {
      try { return target.matches(sel); } catch { return false; }
    })) {
      attachToInput(target);
    }
  });

  loadSettings();
})();
