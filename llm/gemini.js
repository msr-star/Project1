/**
 * Google Gemini REST API Provider for Meanly
 * 
 * Uses standard Node.js fetch to interact with the Gemini API.
 * Never passes keys to the browser.
 */

// Model configuration with primary and automatic fallback
export const GEMINI_MODELS = {
  primary: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  fallback: 'gemini-1.5-flash'
};

// Helper to strip markdown code blocks and extract raw JSON
export function extractJson(text) {
  if (!text) return null;
  let cleaned = text.trim();
  // Strip ```json and ```
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json\s*/i, '').replace(/```\s*$/, '').trim();
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```\s*/, '').replace(/```\s*$/, '').trim();
  }
  try {
    return JSON.parse(cleaned);
  } catch (err) {
    // Try regex match for first JSON object {...}
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch (e) {
        return null;
      }
    }
    return null;
  }
}

export class GeminiProvider {
  constructor(apiKey, primaryModel = GEMINI_MODELS.primary, fallbackModel = GEMINI_MODELS.fallback) {
    this.apiKey = apiKey;
    this.primaryModel = primaryModel;
    this.fallbackModel = fallbackModel;
  }

  async callApi(prompt, systemInstruction = '', isRetry = false) {
    const currentModel = isRetry ? this.fallbackModel : this.primaryModel;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${currentModel}:generateContent?key=${this.apiKey}`;

    const body = {
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }]
        }
      ],
      generationConfig: {
        temperature: 0.1,
        maxOutputTokens: 1000
      }
    };

    if (systemInstruction) {
      body.systemInstruction = {
        parts: [{ text: systemInstruction }]
      };
    }

    let response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });
    } catch (networkErr) {
      throw new Error(`Network failure connecting to Gemini: ${networkErr.message}`);
    }

    if (!response.ok) {
      const errorText = await response.text();
      // If primary model failed with 404 or not found, automatically try fallback model once
      const isNotFound = response.status === 404 || errorText.toLowerCase().includes('not found') || errorText.toLowerCase().includes('not supported');
      if (!isRetry && isNotFound) {
        console.warn(`[Meanly] Primary model ${currentModel} returned 404/not found. Retrying with fallback model ${this.fallbackModel}...`);
        return this.callApi(prompt, systemInstruction, true);
      }

      // Friendly diagnostics for quota or auth errors
      if (response.status === 429) {
        throw new Error('Gemini API rate limit or quota exceeded (429)');
      }
      if (response.status === 400 || response.status === 403) {
        throw new Error(`Gemini API authentication or permission issue (${response.status}): ${errorText.substring(0, 120)}`);
      }

      throw new Error(`Gemini API error (${response.status}): ${errorText.substring(0, 120)}`);
    }

    const data = await response.json();
    const candidateText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!candidateText) {
      throw new Error('Gemini returned an empty response');
    }
    return candidateText;
  }

  async understand({ text, sourceLang, targetLang, recognitionConfidence = 1.0 }) {
    const systemPrompt = `You are Meanly, an AI system that understands spoken Indian languages before translating.
Your goal is to understand the speaker's true intent in Indian travel scenarios (travellers, pilgrims, tourists, shopkeepers, auto drivers, ticket counters).
Languages involved: Telugu (te), Hindi (hi), Bengali (bn), English (en), including mixed speech (e.g., Telugu-English, Hindi-English).

Analyze the sentence:
1. Detect all spoken languages/phrases present.
2. Determine intended meaning clearly in English.
3. Assess confidence (0.0 to 1.0).
4. Identify any ambiguity (e.g., Hindi "kal" which can mean yesterday or tomorrow, "bank" money vs river bank, "right" correct vs right-hand side, "change" coins vs vehicle switch).
5. If ambiguous, OR if confidence < 0.8, OR if recognition confidence < 0.7, set needsClarification = true.
6. When needsClarification is true, provide:
   - question: Short clarification in English.
   - speakerQuestion: The same short clarification question in the SPEAKER's language (${sourceLang}).
   - options: EXACTLY TWO mutually exclusive options. Each option must have:
     - label: Short label in speaker's language (with English in brackets).
     - meaning: Clarified intent in English.
7. If not ambiguous, needsClarification must be false and clarification must be null.

CRITICAL: Return JSON ONLY. Do NOT wrap in markdown fences. Do NOT add extra explanations.

JSON SCHEMA:
{
  "detectedLanguages": ["string"],
  "intendedMeaning": "string",
  "confidence": 0.0 - 1.0,
  "needsClarification": boolean,
  "clarification": {
    "question": "string",
    "speakerQuestion": "string",
    "options": [
      { "label": "string", "meaning": "string" },
      { "label": "string", "meaning": "string" }
    ]
  } | null
}`;

    const userPrompt = `Input Text: "${text}"
Speaker Language: ${sourceLang}
Listener Language: ${targetLang}
Speech Recognition Confidence: ${recognitionConfidence}`;

    let raw = await this.callApi(userPrompt, systemPrompt);
    let parsed = extractJson(raw);

    // One retry if JSON parsing fails
    if (!parsed) {
      const retryPrompt = `Your previous response was not valid JSON. Provide STRICT JSON ONLY conforming to the schema:\n${raw}`;
      raw = await this.callApi(retryPrompt, systemPrompt);
      parsed = extractJson(raw);
    }

    if (!parsed) {
      throw new Error('Failed to parse Gemini response as JSON');
    }

    return parsed;
  }

  async translate({ text, sourceLang, targetLang, clarifiedMeaning = '' }) {
    const systemPrompt = `You are Meanly, an expert speech translator for Indian languages (Telugu, Hindi, Bengali, English).
Your task is to translate spoken conversation naturally for travellers, auto drivers, and shopkeepers.

Guidelines:
- Source may contain mixed speech (code-switching like Hinglish or Tenglish). Detect the meaning and translate into natural, conversational, polite speech in the target language (${targetLang}).
- If clarifiedMeaning is provided, honor that exact intended meaning.
- Assess translation certainty. Set uncertain: true if the source is garbled, slang is unclear, or context is doubtful.
- Provide:
  - translation: Natural translation in target language script.
  - englishMeaning: Clear 1-sentence English explanation of the message.
  - uncertain: boolean (true if doubtful).

CRITICAL: Return JSON ONLY. No markdown, no prose.

JSON SCHEMA:
{
  "translation": "string",
  "englishMeaning": "string",
  "uncertain": boolean
}`;

    const userPrompt = `Text to translate: "${text}"
Source Language: ${sourceLang}
Target Language: ${targetLang}
${clarifiedMeaning ? `Clarified Intent: "${clarifiedMeaning}"` : ''}`;

    let raw = await this.callApi(userPrompt, systemPrompt);
    let parsed = extractJson(raw);

    if (!parsed) {
      const retryPrompt = `Previous response was not valid JSON. Return STRICT JSON ONLY:\n${raw}`;
      raw = await this.callApi(retryPrompt, systemPrompt);
      parsed = extractJson(raw);
    }

    if (!parsed || !parsed.translation) {
      throw new Error('Failed to parse Gemini translation response as JSON');
    }

    return parsed;
  }
}
