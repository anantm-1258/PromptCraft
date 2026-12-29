<meta name="google-site-verification" content="XggATK_zqwxdv0_s2p70sSB0k_yKQCEfA7bS8d_Hayw" />



<div align="center">

<!-- DRAG & DROP banner.png HERE -->

<h1>✨ PromptCraft</h1>

<p>
  <strong>Turn rough ideas into structured, high-performing AI prompts — right inside ChatGPT, Gemini, Claude, and 14+ AI platforms.</strong>
</p>

<p>
  <a href="https://developer.chrome.com/docs/extensions/develop/migrate/what-is-mv3">
    <img src="https://img.shields.io/badge/Chrome-Manifest%20V3-4F46E5?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Chrome Manifest V3" />
  </a>

  <a href="https://addons.mozilla.org/en-GB/firefox/addon/promptcraft/">
  <img src="https://img.shields.io/badge/Firefox-Add--on-FF7139?style=for-the-badge&logo=firefox&logoColor=white" alt="Firefox Add-on" />
</a>

  <a href="https://aistudio.google.com/apikey">
    <img src="https://img.shields.io/badge/Google%20AI%20Studio-Gemini%20API-7C3AED?style=for-the-badge&logo=googlegemini&logoColor=white" alt="Gemini API" />
  </a>
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/License-MIT-059669?style=for-the-badge" alt="MIT License" />
  </a>
  <a href="https://github.com/anantm-1258/PromptCraft/stargazers">
    <img src="https://img.shields.io/github/stars/anantm-1258/PromptCraft?style=for-the-badge&color=F59E0B" alt="GitHub Stars" />
  </a>
  <img src="https://img.shields.io/badge/Dependencies-Zero-0EA5E9?style=for-the-badge" alt="Zero Dependencies" />
</p>

<p>
  <a href="#-visual-showcase">Showcase</a> •
  <a href="#-key-features">Features</a> •
  <a href="#-supported-ai-platforms">Platforms</a> •
  <a href="#-quick-start">Installation</a> •
  <a href="#-keyboard-shortcuts">Shortcuts</a> •
  <a href="#-security--privacy">Privacy</a>
</p>

</div>

---

## 💡 What is PromptCraft?

**PromptCraft** is a fast, zero-dependency **Chrome Extension (Manifest V3)** built with pure Vanilla JavaScript, HTML5, and modern CSS. Powered by the **Google AI Studio (Gemini) API**, it upgrades vague one-liners into crisp, well-structured prompts with clear roles, context, constraints, and output formats — directly inside your favorite AI chat apps.

### ⚡ Before vs. After

| Rough Input | ✨ Enhanced by PromptCraft (`Coding` Mode) |
| :--- | :--- |
| `write a python script to scrape prices and save to csv` | *Act as a senior Python engineer. Write a clean, production-ready Python script using `requests` and `BeautifulSoup` to extract product names and prices from a target URL and export them to a UTF-8 CSV file. Include request timeouts, HTTP error handling, polite headers, and clear inline comments.* |

---

## 🖼️ Visual Showcase

### Inline AI Chat Integration
Click **✨ Enhance** inside your chat composer (or press **`Alt+E`**) to refine your prompt in place, switch modes inline with **`▾`**, and revert instantly with **↩ Undo** (`Ctrl+Z`).

<div align="center">
<!-- DRAG & DROP inline-integration.png HERE -->
</div>

<br />

### Dark & Light Theme Popup
Prefer crafting prompts before pasting? Open the extension popup for a clean workspace with persistent **Dark/Light themes**, 4 optimization modes, and a **One-Click Copy** button (`✓ Copied`).

<div align="center">
<!-- DRAG & DROP popup-showcase.png HERE -->
</div>

---

## 🚀 Key Features

<table>
  <tr>
    <td width="50%">
      <h3>🧩 Native Composer Integration</h3>
      Mounts an isolated Shadow DOM <strong>✨ Enhance</strong> button right inside AI chat toolbars, with an automatic floating fallback if a platform changes its layout.
    </td>
    <td width="50%">
      <h3>🎛️ 4 Optimization Modes</h3>
      Switch between <strong>Balanced</strong>, <strong>Detailed</strong>, <strong>Coding</strong>, and <strong>Concise</strong> from either the inline dropdown or the popup.
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h3>⌨️ Shortcuts & Instant Undo</h3>
      Press <code>Alt+E</code> to enhance directly inside a chat box, and click <strong>↩ Undo</strong> (or <code>Ctrl+Z</code> / <code>Cmd+Z</code>) to restore your original draft.
    </td>
    <td width="50%">
      <h3>🌗 Adaptive Dark & Light UI</h3>
      Automatically matches your system theme on first launch and saves your preference in <code>chrome.storage.local</code>.
    </td>
  </tr>
  <tr>
    <td width="50%">
      <h3>⚙️ Framework-Safe Injection</h3>
      Properly dispatches <code>input</code>, <code>change</code>, and keyboard events across React, ProseMirror, Quill, and Lexical editors so the Send button activates immediately.
    </td>
    <td width="50%">
      <h3>🔒 Privacy-First Architecture</h3>
      Zero trackers, zero external servers — your API key stays in local Chrome storage and all API requests route through <code>background.js</code>.
    </td>
  </tr>
</table>

---

## 🌐 Supported AI Platforms

<div align="center">

| Chat & Assistants | Research & Search | Developer & Open Models |
| :--- | :--- | :--- |
| **ChatGPT** (`chatgpt.com`, `chat.openai.com`) | **Perplexity** (`perplexity.ai`) | **Google AI Studio** (`aistudio.google.com`) |
| **Google Gemini** (`gemini.google.com`) | **Microsoft Copilot** (`copilot.microsoft.com`) | **DeepSeek** (`chat.deepseek.com`) |
| **Claude** (`claude.ai`) | **Grok** (`grok.com`, `x.com/i/grok`) | **Qwen Chat** (`chat.qwen.ai`) |
| **Meta AI** (`meta.ai`) | **Mistral Le Chat** (`chat.mistral.ai`) | **HuggingChat** (`huggingface.co/chat`) |
| **Poe** (`poe.com`) | | **OpenRouter** (`openrouter.ai/chat`) |

</div>

---

## 📦 Quick Start
### 🦊 Firefox
Install directly from [Firefox Add-ons](https://addons.mozilla.org/en-GB/firefox/addon/promptcraft/).


### 1. Download the Extension
```bash
git clone https://github.com/anantm-1258/PromptCraft.git
```
> [!TIP]
> You can also click **Code → Download ZIP** at the top of this page and extract it to a permanent folder.

### 2. Load Unpacked in Chrome
1. Open **`chrome://extensions`** in Chrome, Edge, or Brave.
2. Enable **Developer mode** (top-right toggle).
3. Click **Load unpacked** and select the `PromptCraft` folder containing `manifest.json`.
4. Pin **PromptCraft** to your Chrome toolbar.

### 3. Configure Your Free Gemini API Key
1. Create a free API key at **[Google AI Studio](https://aistudio.google.com/apikey)**.
2. Click the **PromptCraft** icon → click the **⚙️ Settings** gear.
3. Paste your key, choose a model, and click **Save Settings**.

| Model ID | Best For |
| :--- | :--- |
| `gemini-3.5-flash-lite` *(Default)* | Ultra-fast, lightweight prompt rewrites on the free tier |
| `gemini-3.8-flash` | Higher-depth reasoning & detailed technical prompts |
| `gemini-helium` | Fast Gemini 4 performance for everyday & coding tasks |
| `gemini-4-hydrogen` | High-intelligence Gemini 4 prompt structuring |
| *Custom model ID* | Any current or future model supported by Google AI Studio |

---

## ⌨️ Keyboard Shortcuts

| Shortcut (Windows / Linux) | Shortcut (macOS) | Action |
| :--- | :--- | :--- |
| `Alt + E` | `Option + E` | Enhance the active prompt inside any supported AI chat |
| `Ctrl + Z` | `Cmd + Z` | Undo and restore your original prompt |
| `Ctrl + Enter` | `Cmd + Enter` | Enhance prompt inside the PromptCraft popup |

---

## 📁 Project Structure

<details>
<summary><strong>Click to expand file tree</strong></summary>

```text
PromptCraft/
├── icons/
│   ├── icon.svg          # Source vector icon
│   ├── icon16.png        # Toolbar icon
│   ├── icon48.png        # Extensions page icon
│   └── icon128.png       # Manifest / Web Store icon
├── manifest.json         # Manifest V3 config & host matches
├── background.js         # Service worker for Gemini API calls
├── content.js            # Multi-platform SPA adapter & Shadow DOM UI
├── content.css           # Isolated Shadow DOM host styles
├── popup.html            # Enhancer & Settings popup markup
├── popup.css             # Light/Dark theme CSS variables & layout
├── popup.js              # Popup state, copy logic & settings persistence
├── LICENSE               # MIT License
└── README.md             # Project documentation
```

</details>

---

## 🔒 Security & Privacy

> [!NOTE]
> PromptCraft requests only the minimum Chrome permissions needed to work:
> - **`storage`** — Saves your API key, theme, model, and mode locally in `chrome.storage.local`.
> - **`activeTab`** — Interacts with the active AI chat tab when enhancing prompts.
> - **`https://generativelanguage.googleapis.com/*`** — Sends requests directly from `background.js` to Google's official Gemini API.

---

## 🤝 Contributing & License

Contributions, new platform adapters, and bug reports are always welcome! Feel free to open an [issue](https://github.com/anantm-1258/PromptCraft/issues) or submit a pull request.

Distributed under the **MIT License** — see [LICENSE](LICENSE) for full details.

<div align="center">

<br />

**If PromptCraft saves you time, consider giving it a ⭐ on [GitHub](https://github.com/anantm-1258/PromptCraft)!**

</div>
