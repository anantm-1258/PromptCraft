'use strict';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const PRESET_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-helium',
  'gemini-4-hydrogen'
];

const els = {
  html: document.documentElement,
  themeToggleBtn: document.getElementById('theme-toggle-btn'),
  settingsToggleBtn: document.getElementById('settings-toggle-btn'),
  mainView: document.getElementById('main-view'),
  settingsView: document.getElementById('settings-view'),
  apiKeyBanner: document.getElementById('api-key-banner'),
  bannerOpenSettings: document.getElementById('banner-open-settings'),
  promptInput: document.getElementById('prompt-input'),
  charCount: document.getElementById('char-count'),
  modePills: document.getElementById('mode-pills'),
  enhanceBtn: document.getElementById('enhance-btn'),
  enhanceBtnLabel: document.querySelector('#enhance-btn .btn-label'),
  enhanceBtnSpinner: document.querySelector('#enhance-btn .btn-spinner'),
  errorBox: document.getElementById('error-box'),
  resultCard: document.getElementById('result-card'),
  resultModeBadge: document.getElementById('result-mode-badge'),
  resultOutput: document.getElementById('result-output'),
  copyBtn: document.getElementById('copy-btn'),
  copyBtnText: document.getElementById('copy-btn-text'),
  backToMainBtn: document.getElementById('back-to-main-btn'),
  apiKeyInput: document.getElementById('api-key-input'),
  toggleKeyVisibility: document.getElementById('toggle-key-visibility'),
  modelSelect: document.getElementById('model-select'),
  customModelInput: document.getElementById('custom-model-input'),
  inlineToggle: document.getElementById('inline-toggle'),
  saveSettingsBtn: document.getElementById('save-settings-btn'),
  saveStatus: document.getElementById('save-status')
};

let selectedMode = 'Balanced';
let lastEnhancedText = '';
let copyResetTimer = null;
let saveStatusTimer = null;

/* ------------------------------------------------------------------
 * Theme Management
 * ------------------------------------------------------------------ */

function applyTheme(theme) {
  const resolved = theme === 'dark' ? 'dark' : 'light';
  els.html.setAttribute('data-theme', resolved);
}

async function toggleTheme() {
  const current = els.html.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  await chrome.storage.local.set({ theme: next });
}

/* ------------------------------------------------------------------
 * View Switching
 * ------------------------------------------------------------------ */

function showView(viewName) {
  const isSettings = viewName === 'settings';
  els.mainView.classList.toggle('hidden', isSettings);
  els.settingsView.classList.toggle('hidden', !isSettings);
  els.settingsToggleBtn.classList.toggle('active', isSettings);
  els.settingsToggleBtn.setAttribute('aria-expanded', String(isSettings));
  if (isSettings) {
    els.saveStatus.classList.add('hidden');
  }
}

/* ------------------------------------------------------------------
 * Mode Selection & Character Counter
 * ------------------------------------------------------------------ */

function setSelectedMode(mode) {
  selectedMode = mode || 'Balanced';
  const buttons = els.modePills.querySelectorAll('.pill');
  buttons.forEach((btn) => {
    const active = btn.dataset.mode === selectedMode;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function updateCharCount() {
  const len = els.promptInput.value.length;
  els.charCount.textContent = `${len} ${len === 1 ? 'char' : 'chars'}`;
}

/* ------------------------------------------------------------------
 * Enhance Prompt Flow
 * ------------------------------------------------------------------ */

function setLoading(loading) {
  els.enhanceBtn.disabled = loading;
  els.enhanceBtnLabel.textContent = loading ? 'Enhancing…' : '✨ Enhance Prompt';
  els.enhanceBtnSpinner.classList.toggle('hidden', !loading);
}

function showError(message) {
  els.errorBox.textContent = message;
  els.errorBox.classList.remove('hidden');
}

function clearError() {
  els.errorBox.textContent = '';
  els.errorBox.classList.add('hidden');
}

async function handleEnhance() {
  const promptText = els.promptInput.value.trim();
  clearError();

  if (!promptText) {
    showError('Please enter a prompt to enhance.');
    els.promptInput.focus();
    return;
  }

  setLoading(true);
  try {
    const response = await chrome.runtime.sendMessage({
      type: 'ENHANCE_PROMPT',
      prompt: promptText,
      mode: selectedMode
    });

    if (!response || !response.ok) {
      showError(response?.error || 'Could not enhance prompt. Please try again.');
      if (response?.code === 'MISSING_API_KEY') {
        els.apiKeyBanner.classList.remove('hidden');
      }
      return;
    }

    lastEnhancedText = response.enhancedPrompt;
    els.resultOutput.textContent = lastEnhancedText;
    els.resultModeBadge.textContent = response.mode || selectedMode;
    els.resultCard.classList.remove('hidden');
    resetCopyButton();
  } catch {
    showError('Failed to reach background service. Please reload the extension and try again.');
  } finally {
    setLoading(false);
  }
}

/* ------------------------------------------------------------------
 * One-Click Copy Button
 * ------------------------------------------------------------------ */

function resetCopyButton() {
  if (copyResetTimer) {
    clearTimeout(copyResetTimer);
    copyResetTimer = null;
  }
  els.copyBtn.classList.remove('copied');
  els.copyBtnText.textContent = 'Copy';
}

async function handleCopy() {
  if (!lastEnhancedText) return;
  try {
    await navigator.clipboard.writeText(lastEnhancedText);
    els.copyBtn.classList.add('copied');
    els.copyBtnText.textContent = '✓ Copied';
    if (copyResetTimer) clearTimeout(copyResetTimer);
    copyResetTimer = setTimeout(() => {
      resetCopyButton();
    }, 2000);
  } catch {
    showError('Clipboard copy failed. You can still select and copy the text manually.');
  }
}

/* ------------------------------------------------------------------
 * Settings Load & Save
 * ------------------------------------------------------------------ */

function syncCustomModelVisibility() {
  const isCustom = els.modelSelect.value === 'custom';
  els.customModelInput.classList.toggle('hidden', !isCustom);
  if (isCustom) {
    els.customModelInput.focus();
  }
}

async function loadState() {
  const stored = await chrome.storage.local.get([
    'apiKey',
    'model',
    'theme',
    'defaultMode',
    'inlineButtonEnabled'
  ]);

  // Theme defaults to system preference
  const systemDark =
    window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(stored.theme || (systemDark ? 'dark' : 'light'));

  // Mode
  setSelectedMode(stored.defaultMode || 'Balanced');

  // API key banner & input
  const savedKey = typeof stored.apiKey === 'string' ? stored.apiKey.trim() : '';
  els.apiKeyInput.value = savedKey;
  els.apiKeyBanner.classList.toggle('hidden', Boolean(savedKey));

  // Model selector (auto-migrate deprecated 2.5 defaults to active replacement)
  let savedModel =
    typeof stored.model === 'string' && stored.model.trim()
      ? stored.model.trim()
      : DEFAULT_MODEL;
  if (savedModel === 'gemini-2.5-flash') {
    savedModel = 'gemini-3.5-flash-lite';
    await chrome.storage.local.set({ model: savedModel });
  } else if (savedModel === 'gemini-2.5-pro') {
    savedModel = 'gemini-3.8-flash';
    await chrome.storage.local.set({ model: savedModel });
  }

  if (PRESET_MODELS.includes(savedModel)) {
    els.modelSelect.value = savedModel;
    els.customModelInput.value = '';
    els.customModelInput.classList.add('hidden');
  } else {
    els.modelSelect.value = 'custom';
    els.customModelInput.value = savedModel;
    els.customModelInput.classList.remove('hidden');
  }

  // Inline button toggle (default enabled)
  els.inlineToggle.checked = stored.inlineButtonEnabled !== false;

  updateCharCount();
}

async function saveSettings() {
  const apiKey = els.apiKeyInput.value.trim();
  const isCustomModel = els.modelSelect.value === 'custom';
  const model = isCustomModel
    ? els.customModelInput.value.trim() || DEFAULT_MODEL
    : els.modelSelect.value;
  const inlineButtonEnabled = els.inlineToggle.checked;

  await chrome.storage.local.set({
    apiKey,
    model,
    inlineButtonEnabled
  });

  els.apiKeyBanner.classList.toggle('hidden', Boolean(apiKey));
  els.saveStatus.textContent = '✓ Settings saved';
  els.saveStatus.classList.remove('hidden');

  if (saveStatusTimer) clearTimeout(saveStatusTimer);
  saveStatusTimer = setTimeout(() => {
    els.saveStatus.classList.add('hidden');
  }, 2500);
}

/* ------------------------------------------------------------------
 * Event Listeners
 * ------------------------------------------------------------------ */

els.themeToggleBtn.addEventListener('click', toggleTheme);

els.settingsToggleBtn.addEventListener('click', () => {
  const settingsOpen = !els.settingsView.classList.contains('hidden');
  showView(settingsOpen ? 'main' : 'settings');
});

els.backToMainBtn.addEventListener('click', () => showView('main'));
els.bannerOpenSettings.addEventListener('click', () => {
  showView('settings');
  els.apiKeyInput.focus();
});

els.promptInput.addEventListener('input', updateCharCount);
els.promptInput.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
    e.preventDefault();
    handleEnhance();
  }
});

els.modePills.addEventListener('click', async (e) => {
  const btn = e.target.closest('.pill');
  if (!btn || !btn.dataset.mode) return;
  setSelectedMode(btn.dataset.mode);
  await chrome.storage.local.set({ defaultMode: selectedMode });
});

els.enhanceBtn.addEventListener('click', handleEnhance);
els.copyBtn.addEventListener('click', handleCopy);

els.toggleKeyVisibility.addEventListener('click', () => {
  const isPassword = els.apiKeyInput.type === 'password';
  els.apiKeyInput.type = isPassword ? 'text' : 'password';
  els.toggleKeyVisibility.textContent = isPassword ? 'Hide' : 'Show';
  els.toggleKeyVisibility.setAttribute('aria-label', isPassword ? 'Hide API key' : 'Show API key');
});

els.modelSelect.addEventListener('change', syncCustomModelVisibility);
els.saveSettingsBtn.addEventListener('click', saveSettings);

loadState();
