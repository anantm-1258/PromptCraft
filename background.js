'use strict';

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_MODE = 'Balanced';
const REQUEST_TIMEOUT_MS = 30000;

const MODE_DIRECTIVES = {
  Balanced:
    'Optimize for clarity, precision, and balanced depth. Add a helpful role, essential context, clear constraints, and an appropriate output format without unnecessary verbosity.',
  Detailed:
    'Produce a comprehensive, thorough prompt. Explicitly define the expert persona, background context, step-by-step requirements, edge cases to consider, tone, and structured output format.',
  Coding:
    'Optimize specifically for software engineering tasks. Specify the technical role, target language/framework context, architectural and code-quality expectations, edge-case handling, error handling, and desired response format (clean runnable code with concise explanations).',
  Concise:
    'Rewrite into a crisp, high-signal, tightly focused prompt. Eliminate ambiguity and fluff while keeping every essential constraint and the desired output format in as few words as possible.'
};

function buildSystemInstruction(mode) {
  const modeKey = Object.prototype.hasOwnProperty.call(MODE_DIRECTIVES, mode)
    ? mode
    : DEFAULT_MODE;

  return [
    'You are PromptCraft, an expert prompt engineer.',
    'Your task is to transform a user\'s rough draft prompt into a clear, structured, high-performing prompt for a modern AI assistant.',
    '',
    `Enhancement Mode: ${modeKey}`,
    `Mode Guidance: ${MODE_DIRECTIVES[modeKey]}`,
    '',
    'Strict Rules:',
    '1. Preserve the user\'s original intent, core topic, language, and any specific names, data, or technical terms.',
    '2. Add role, context, constraints, and output format only where they genuinely improve the result.',
    '3. Do NOT answer the user\'s prompt — only rewrite and enhance the prompt itself.',
    '4. Return ONLY the enhanced prompt text. Never include conversational filler, greetings, explanations, preambles (such as "Here is your enhanced prompt:"), surrounding quotation marks, or outer markdown code fences.'
  ].join('\n');
}

function cleanEnhancedOutput(text) {
  let cleaned = (text || '').trim();
  // Strip accidental outer triple-backtick fences if the model wrapped the entire response.
  const fenceMatch = cleaned.match(/^```(?:\w+)?\s*\n([\s\S]*?)\n```$/);
  if (fenceMatch) {
    cleaned = fenceMatch[1].trim();
  }
  return cleaned;
}

function mapApiError(status, apiErrorPayload) {
  const apiMessage = apiErrorPayload?.error?.message || '';
  const apiStatus = apiErrorPayload?.error?.status || '';

  if (status === 400) {
    if (/api\s*key/i.test(apiMessage) || apiStatus === 'INVALID_ARGUMENT') {
      return {
        code: 'INVALID_API_KEY',
        message: 'Invalid API key or request format. Please verify your Google AI Studio API key and model in Settings.'
      };
    }
    return {
      code: 'BAD_REQUEST',
      message: apiMessage
        ? `Request error (400): ${apiMessage}`
        : 'The Gemini API rejected this request. Check your model name in Settings and try again.'
    };
  }

  if (status === 401 || status === 403) {
    return {
      code: 'AUTH_ERROR',
      message: 'Access denied (403). Your Google AI Studio API key may be invalid, expired, or restricted.'
    };
  }

  if (status === 404) {
    return {
      code: 'MODEL_NOT_FOUND',
      message: apiMessage
        ? `Model unavailable (404): ${apiMessage} Open Settings and switch to gemini-3.5-flash-lite, gemini-3.8-flash, or gemini-helium.`
        : 'Selected Gemini model was not found. Open Settings and switch to gemini-3.5-flash-lite, gemini-3.8-flash, or gemini-helium.'
    };
  }

  if (status === 429) {
    return {
      code: 'RATE_LIMITED',
      message: 'Rate limit reached (429). Please wait a few seconds before enhancing again.'
    };
  }

  if (status >= 500) {
    return {
      code: 'SERVER_ERROR',
      message: 'Google AI Studio is temporarily unavailable. Please try again in a moment.'
    };
  }

  return {
    code: 'API_ERROR',
    message: apiMessage
      ? `Gemini API error (${status}): ${apiMessage}`
      : `Unexpected error from Gemini API (HTTP ${status}).`
  };
}

async function enhancePromptWithGemini(rawPrompt, requestedMode) {
  const promptText = typeof rawPrompt === 'string' ? rawPrompt.trim() : '';
  if (!promptText) {
    return {
      ok: false,
      code: 'EMPTY_PROMPT',
      error: 'Please enter a prompt before enhancing.'
    };
  }

  const stored = await chrome.storage.local.get(['apiKey', 'model', 'defaultMode']);
  const apiKey = typeof stored.apiKey === 'string' ? stored.apiKey.trim() : '';
  const model =
    typeof stored.model === 'string' && stored.model.trim()
      ? stored.model.trim()
      : DEFAULT_MODEL;
  const mode = requestedMode || stored.defaultMode || DEFAULT_MODE;

  if (!apiKey) {
    return {
      ok: false,
      code: 'MISSING_API_KEY',
      error: 'No API key found. Click the PromptCraft extension icon and add your Google AI Studio API key in Settings.'
    };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const payload = {
    system_instruction: {
      parts: [{ text: buildSystemInstruction(mode) }]
    },
    contents: [
      {
        role: 'user',
        parts: [{ text: promptText }]
      }
    ],
    generationConfig: {
      temperature: mode === 'Concise' ? 0.35 : 0.65,
      topP: 0.9
    }
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    });

    let data = null;
    try {
      data = await response.json();
    } catch {
      data = null;
    }

    if (!response.ok) {
      const mapped = mapApiError(response.status, data);
      return {
        ok: false,
        code: mapped.code,
        error: mapped.message
      };
    }

    const candidate = data?.candidates?.[0];
    if (!candidate) {
      const blockReason = data?.promptFeedback?.blockReason;
      return {
        ok: false,
        code: 'NO_CANDIDATE',
        error: blockReason
          ? `Request was blocked by safety filters (${blockReason}). Try rephrasing your prompt.`
          : 'Gemini returned an empty response. Please try again.'
      };
    }

    const parts = candidate.content?.parts || [];
    const combinedText = parts
      .map((part) => (typeof part.text === 'string' ? part.text : ''))
      .join('')
      .trim();

    const enhancedPrompt = cleanEnhancedOutput(combinedText);
    if (!enhancedPrompt) {
      return {
        ok: false,
        code: 'EMPTY_RESULT',
        error: 'Could not extract an enhanced prompt from the response. Please try again.'
      };
    }

    return {
      ok: true,
      enhancedPrompt,
      mode,
      model
    };
  } catch (err) {
    if (err && err.name === 'AbortError') {
      return {
        ok: false,
        code: 'TIMEOUT',
        error: 'Request timed out. Check your internet connection and try again.'
      };
    }
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      error: 'Network error while contacting Google AI Studio. Check your connection and try again.'
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || typeof message.type !== 'string') {
    return false;
  }

  if (message.type === 'ENHANCE_PROMPT') {
    enhancePromptWithGemini(message.prompt, message.mode)
      .then((result) => sendResponse(result))
      .catch(() => {
        sendResponse({
          ok: false,
          code: 'UNKNOWN_ERROR',
          error: 'An unexpected error occurred while enhancing your prompt.'
        });
      });
    return true; // Keep message channel open for async response
  }

  return false;
});
