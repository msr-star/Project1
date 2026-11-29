/**
 * Optional OpenAI Provider for Meanly
 * Allows using OPENAI_API_KEY as an alternative or backup provider.
 */

import { extractJson } from './gemini.js';

export class OpenAIProvider {
  constructor(apiKey, model = 'gpt-4o-mini') {
    this.apiKey = apiKey;
    this.model = model;
  }

  async callApi(messages) {
    const url = 'https://api.openai.com/v1/chat/completions';
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.apiKey}`
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: 0.1,
        response_format: { type: 'json_object' }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`OpenAI API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content;
  }

  async understand({ text, sourceLang, targetLang, recognitionConfidence = 1.0 }) {
    const messages = [
      {
        role: 'system',
        content: `You are Meanly. Understand Indian travel dialogue (Telugu, Hindi, Bengali, English).
Detect ambiguity (e.g. Hindi "kal" = yesterday/tomorrow, "bank" = money/river, "right" = correct/direction, "change" = coins/switch).
If ambiguous or confidence < 0.8, set needsClarification = true with exactly 2 options.
Return JSON ONLY:
{
  "detectedLanguages": ["string"],
  "intendedMeaning": "string",
  "confidence": number,
  "needsClarification": boolean,
  "clarification": {
    "question": "string",
    "speakerQuestion": "string",
    "options": [
      { "label": "string", "meaning": "string" },
      { "label": "string", "meaning": "string" }
    ]
  } | null
}`
      },
      {
        role: 'user',
        content: `Text: "${text}", Source: ${sourceLang}, Target: ${targetLang}, RecognitionConfidence: ${recognitionConfidence}`
      }
    ];

    const raw = await this.callApi(messages);
    const parsed = extractJson(raw);
    if (!parsed) throw new Error('Failed to parse OpenAI JSON');
    return parsed;
  }

  async translate({ text, sourceLang, targetLang, clarifiedMeaning = '' }) {
    const messages = [
      {
        role: 'system',
        content: `You are Meanly translator. Translate into natural ${targetLang}.
Return JSON ONLY:
{
  "translation": "string",
  "englishMeaning": "string",
  "uncertain": boolean
}`
      },
      {
        role: 'user',
        content: `Text: "${text}", Source: ${sourceLang}, Target: ${targetLang}, Clarified: "${clarifiedMeaning}"`
      }
    ];

    const raw = await this.callApi(messages);
    const parsed = extractJson(raw);
    if (!parsed || !parsed.translation) throw new Error('Failed to parse OpenAI translation JSON');
    return parsed;
  }
}
