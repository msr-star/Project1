/**
 * Meanly – Understand Before Translating
 * Express Backend Server
 * 
 * Binds to 0.0.0.0 on port 3000 (configurable via PORT env).
 * Serves static UI from /public, provides /api/status, /api/understand, and /api/translate.
 */

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { initLLM, getStatus, understand, translate } from './llm/index.js';

// Load environment variables from .env if present
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize LLM gateway
initLLM();

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);
const HOST = '0.0.0.0';

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json({ limit: '64kb' }));

/**
 * Lightweight in-memory rate limiter
 * Max 30 requests per minute per IP address
 */
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = 30;
const ipRequestHistory = new Map();

// Periodic cleanup of expired rate limit entries every 2 minutes
setInterval(() => {
  const now = Date.now();
  for (const [ip, timestamps] of ipRequestHistory.entries()) {
    const valid = timestamps.filter(ts => now - ts < RATE_LIMIT_WINDOW_MS);
    if (valid.length === 0) {
      ipRequestHistory.delete(ip);
    } else {
      ipRequestHistory.set(ip, valid);
    }
  }
}, 2 * 60 * 1000).unref();

function rateLimiter(req, res, next) {
  const clientIp = req.ip || req.socket.remoteAddress || '127.0.0.1';
  const now = Date.now();
  let timestamps = ipRequestHistory.get(clientIp) || [];

  // Filter timestamps within current window
  timestamps = timestamps.filter(ts => now - ts < RATE_LIMIT_WINDOW_MS);

  if (timestamps.length >= RATE_LIMIT_MAX) {
    return res.status(429).json({
      error: 'Too many requests. Please wait a moment before trying again.'
    });
  }

  timestamps.push(now);
  ipRequestHistory.set(clientIp, timestamps);
  next();
}

app.use('/api/', rateLimiter);

/**
 * Normalizes language codes (e.g. 'te-IN' -> 'te')
 */
function normalizeLang(lang) {
  if (!lang || typeof lang !== 'string') return 'en';
  const code = lang.split('-')[0].toLowerCase();
  const allowed = ['te', 'hi', 'bn', 'en'];
  return allowed.includes(code) ? code : 'en';
}

/**
 * Validates text input
 */
function validateTextInput(text) {
  if (typeof text !== 'string') {
    return { valid: false, message: 'Input text must be a string.' };
  }
  const trimmed = text.trim();
  if (trimmed.length === 0) {
    return { valid: false, message: 'Input text cannot be empty.' };
  }
  if (trimmed.length > 500) {
    return { valid: false, message: 'Input text exceeds the 500 character limit.' };
  }
  return { valid: true, text: trimmed };
}

/**
 * GET /api/status
 * Returns current running mode ("live" or "demo") and provider information.
 */
app.get('/api/status', (req, res) => {
  const status = getStatus();
  res.json({
    mode: status.mode, // "live" | "demo"
    provider: status.provider,
    hasApiKey: status.hasApiKey
  });
});

/**
 * POST /api/understand
 * Input: { text, sourceLang, targetLang, recognitionConfidence? }
 * Output: { detectedLanguages: [], intendedMeaning: "", confidence: 0-1, needsClarification: boolean, clarification: {...} | null }
 */
app.post('/api/understand', async (req, res) => {
  try {
    const { text, sourceLang, targetLang, recognitionConfidence } = req.body;

    const validation = validateTextInput(text);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.message });
    }

    const sLang = normalizeLang(sourceLang);
    const tLang = normalizeLang(targetLang);
    const conf = typeof recognitionConfidence === 'number' ? recognitionConfidence : 1.0;

    const result = await understand({
      text: validation.text,
      sourceLang: sLang,
      targetLang: tLang,
      recognitionConfidence: conf
    });

    res.json({
      detectedLanguages: result.detectedLanguages || [sLang],
      intendedMeaning: result.intendedMeaning || '',
      confidence: typeof result.confidence === 'number' ? result.confidence : 0.8,
      needsClarification: Boolean(result.needsClarification),
      clarification: result.clarification || null,
      fallback: Boolean(result.fallback),
      unmatchedDemo: Boolean(result.unmatchedDemo)
    });
  } catch (err) {
    console.error('[Meanly] Error in /api/understand:', err);
    res.status(500).json({
      error: 'Something went wrong while understanding your message. Tap to try again.'
    });
  }
});

/**
 * POST /api/translate
 * Input: { text, sourceLang, targetLang, clarifiedMeaning? }
 * Output: { translation: "", englishMeaning: "", uncertain: boolean }
 */
app.post('/api/translate', async (req, res) => {
  try {
    const { text, sourceLang, targetLang, clarifiedMeaning } = req.body;

    const validation = validateTextInput(text);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.message });
    }

    const sLang = normalizeLang(sourceLang);
    const tLang = normalizeLang(targetLang);

    const result = await translate({
      text: validation.text,
      sourceLang: sLang,
      targetLang: tLang,
      clarifiedMeaning: typeof clarifiedMeaning === 'string' ? clarifiedMeaning : ''
    });

    res.json({
      translation: result.translation || '',
      englishMeaning: result.englishMeaning || '',
      uncertain: Boolean(result.uncertain),
      fallback: Boolean(result.fallback),
      unmatchedDemo: Boolean(result.unmatchedDemo)
    });
  } catch (err) {
    console.error('[Meanly] Error in /api/translate:', err);
    res.status(500).json({
      error: 'Something went wrong while translating your message. Tap to try again.'
    });
  }
});

// Serve static frontend files from /public
app.use(express.static(path.join(__dirname, 'public')));

// Fallback to index.html for root routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Start Express HTTP Server
const server = app.listen(PORT, HOST, () => {
  console.log(`[Meanly] Server listening at http://${HOST}:${PORT}`);
  console.log(`[Meanly] Serving static files from ${path.join(__dirname, 'public')}`);
});

export { app, server };
