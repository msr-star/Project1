/**
 * Meanly LLM Gateway & Fallback Orchestrator
 * 
 * Selects between Live AI (Gemini or OpenAI) and Offline Phrasebook Demo Mode.
 * Ensures zero crashes, graceful fallbacks, and honest status reporting.
 */

import { GeminiProvider } from './gemini.js';
import { OpenAIProvider } from './openai.js';
import { matchPhrase, checkAmbiguity } from '../data/phrasebook.js';

let activeProvider = null;
let activeMode = 'demo';
let providerName = 'Offline Phrasebook';

export function initLLM() {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (geminiKey && geminiKey !== 'your_gemini_api_key_here' && geminiKey !== 'your_key_here') {
    activeProvider = new GeminiProvider(geminiKey);
    activeMode = 'live';
    providerName = 'Google Gemini';
    console.log('[Meanly] Mode: LIVE (Google Gemini initialized)');
  } else if (openaiKey) {
    activeProvider = new OpenAIProvider(openaiKey);
    activeMode = 'live';
    providerName = 'OpenAI';
    console.log('[Meanly] Mode: LIVE (OpenAI initialized)');
  } else {
    activeProvider = null;
    activeMode = 'demo';
    providerName = 'Offline Phrasebook';
    console.log('[Meanly] Mode: DEMO (No API keys provided, running with offline phrasebook)');
  }
}

export function getStatus() {
  return {
    mode: activeMode,
    provider: providerName,
    hasApiKey: activeMode === 'live'
  };
}

/**
 * Understand step:
 * 1. Always checks local ambiguity rules first (e.g. "kal", "bank", "right", "change").
 * 2. If in Live mode, calls LLM for deep understanding and nuanced clarification.
 * 3. If in Demo mode or if LLM fails, uses offline phrasebook logic.
 */
export async function understand({ text, sourceLang = 'te', targetLang = 'bn', recognitionConfidence = 1.0 }) {
  // First, check explicit ambiguity rules
  const localAmbiguity = checkAmbiguity(text, sourceLang);
  if (localAmbiguity) {
    return {
      detectedLanguages: [sourceLang],
      intendedMeaning: `Ambiguous statement containing '${localAmbiguity.ruleId}'`,
      confidence: 0.65,
      needsClarification: true,
      clarification: {
        question: localAmbiguity.question,
        speakerQuestion: localAmbiguity.speakerQuestion,
        options: localAmbiguity.options
      },
      fallback: false
    };
  }

  // If live provider is active, attempt LLM call
  if (activeProvider && activeMode === 'live') {
    try {
      const result = await activeProvider.understand({ text, sourceLang, targetLang, recognitionConfidence });
      return {
        ...result,
        fallback: false
      };
    } catch (err) {
      console.warn(`[Meanly] Live LLM understand failed (${err.message}). Falling back to phrasebook.`);
    }
  }

  // Offline / Demo fallback
  const match = matchPhrase(text, sourceLang);
  if (match) {
    return {
      detectedLanguages: [sourceLang],
      intendedMeaning: match.entry.englishMeaning,
      confidence: Math.min(0.95, match.score),
      needsClarification: false,
      clarification: null,
      matchedPhraseId: match.entry.id,
      fallback: activeMode === 'live' // true if was live but had to fall back
    };
  }

  // Not matched in demo mode
  return {
    detectedLanguages: [sourceLang],
    intendedMeaning: 'Unrecognized phrase in offline demo mode',
    confidence: 0.2,
    needsClarification: false,
    clarification: null,
    unmatchedDemo: true,
    fallback: true
  };
}

/**
 * Translate step:
 * 1. If in Live mode, calls LLM for target language generation.
 * 2. If in Demo mode or if LLM fails, retrieves translation from phrasebook.
 */
export async function translate({ text, sourceLang = 'te', targetLang = 'bn', clarifiedMeaning = '' }) {
  // If live provider is active, attempt LLM call
  if (activeProvider && activeMode === 'live') {
    try {
      const result = await activeProvider.translate({ text, sourceLang, targetLang, clarifiedMeaning });
      return {
        ...result,
        fallback: false
      };
    } catch (err) {
      console.warn(`[Meanly] Live LLM translate failed (${err.message}). Falling back to phrasebook.`);
    }
  }

  // Offline / Demo fallback
  const match = matchPhrase(text, sourceLang, clarifiedMeaning);
  if (match && match.entry.translations[targetLang]) {
    return {
      translation: match.entry.translations[targetLang],
      englishMeaning: match.entry.englishMeaning,
      uncertain: match.score < 0.6,
      fallback: activeMode === 'live',
      demoNote: null
    };
  }

  // Generic fallback if nothing matches in demo mode
  return {
    translation: "Demo mode only knows common travel phrases. Add an API key for full translation.",
    englishMeaning: "Demo mode only knows common travel phrases. Add an API key for full translation.",
    uncertain: false,
    unmatchedDemo: true,
    fallback: true
  };
}
