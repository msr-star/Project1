# Meanly – Understand Before Translating

> **A voice-first, mobile-friendly cross-language communicator designed for Indian travellers, pilgrims, tourists, migrant workers, shopkeepers, auto drivers, and ticket counter staff.**

---

## 🌟 What Meanly Is & Why It Exists

In India, travelling across states often means arriving in a city where nobody speaks your native tongue. An elderly pilgrim from Andhra Pradesh landing in Howrah, Kolkata, or an auto driver in Hyderabad negotiating with a tourist from Delhi cannot easily use standard translation apps:
1. Standard translators translate blindly without checking intent.
2. Many spoken Indian words are fundamentally **ambiguous** unless contextualized.
3. Elders and workers often struggle with typing and complex smartphone keyboards.

### 💡 The Key Difference: Understand Before Translating
Meanly **understands the speaker's true intent before generating a translation**. If an utterance is ambiguous, Meanly pauses, **speaks ONE short clarification question aloud in the speaker's language**, and presents two large, high-contrast tappable choice buttons. 

#### Classic Example:
- **Person A speaks in Hindi:** *"Kal bus kahan milegi?"*
  *(In Hindi, "kal" can mean either "yesterday" or "tomorrow")*
- **Meanly clarifies:** Asks *"Did you mean yesterday or tomorrow?"* (and speaks *"क्या आपका मतलब बीते हुए कल से है या आने वाले कल से?"* aloud).
- **Person A taps:** `Tomorrow (आने वाला कल)`.
- **Meanly translates to Telugu:** Speaks *"రేపు బస్సు ఎక్కడ దొరుకుతుంది?"* aloud and displays the sentence clearly for Person B.

---

## 🗣️ Supported Languages & Accents

| Language | Locale Code | Script | Spoken Example |
| :--- | :--- | :--- | :--- |
| **Telugu** | `te-IN` | తెలుగు | *"రేపు బస్సు ఎక్కడ దొరుకుతుంది?"* |
| **Hindi** | `hi-IN` | हिन्दी | *"कल बस कहाँ मिलेगी?"* |
| **Bengali** | `bn-IN` | বাংলা | *"কাল বাস কোথায় পাওয়া যাবে?"* |
| **English** | `en-IN` | Latin | *"Where will I get the bus tomorrow?"* |

*Also supports code-switching and mixed speech (e.g., Telugu-English and Hindi-English / Hinglish).*

---

## 🚀 How to Run

### Method 1: Docker (Zero Configuration, No Keys Needed)

Meanly is designed to start out-of-the-box with **no secret keys and no `.env` file**:

```bash
docker compose up --build
```

Open your browser and navigate to:
👉 **[http://localhost:3000](http://localhost:3000)**

To stop it:

Click the Command Prompt window where the app is running.
Press Ctrl + C.
Run:
docker compose down

---

### Method 2: Running Directly with Node.js

Requires **Node.js 20+** installed:

```bash
# 1. Navigate to the project directory
cd meanly

# 2. Install dependencies
npm install

# 3. Start the server
npm start
```

The application will start on port `3000`. Open **[http://localhost:3000](http://localhost:3000)**.

---

## 🔑 AI Modes & Live API Key Setup

Meanly operates seamlessly in two modes:

### 1. Offline Phrasebook Demo Mode (Default, No Keys Required)
- If `GEMINI_API_KEY` is not present, Meanly runs locally using a built-in travel phrasebook (`data/phrasebook.js`) covering over 25 essential scenarios (asking prices, directions, platforms, auto fare, temples, washrooms, water, hospitals, tickets, luggage, and ambiguity rules).
- A friendly banner displays:  
  `"AI key not set. Running in demo mode with built-in travel phrases."`
- The system handles the *"Kal bus kahan milegi?"* scenario, bank inquiries, direction ambiguity, and currency change offline.

### 2. Live AI Mode (Google Gemini)
To enable live AI understanding and open-domain translation across arbitrary sentences:

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Add your Google Gemini API key:
   ```env
   GEMINI_API_KEY=AIzaSyYourActualKeyHere
   GEMINI_MODEL=gemini-2.5-flash
   PORT=3000
   ```
3. Restart the server (`npm start` or `docker compose up --build`).
4. The banner will update to:  
   `"Live AI mode active with Google Gemini"`

> **Safety Notice:** Your API key is used **exclusively on the backend** via REST and is **never** transmitted to the client browser. If a network blip or quota exhaustion occurs, Meanly automatically falls back to the offline phrasebook without crashing. It also automatically retries using a fallback model (`gemini-1.5-flash`) if `gemini-2.5-flash` is unavailable.

---

## ⚡ "Try a Sample" Feature (Mic-Free Testing)

Underneath each microphone button, Meanly includes a quick **"⚡ Try a sample"** button. This enables instant evaluation in any browser and during demo recording without needing microphone permissions:
- **Hindi:** Fills `"Kal bus kahan milegi?"` and triggers the live yesterday/tomorrow clarification prompt.
- **Telugu:** Fills `"ఈ ధర ఎంత?"` and asks for the item's price.
- **Bengali:** Fills `"জল কোথায় পাওয়া যাবে?"` and translates drinking water inquiry.
- **English:** Fills `"Where is the temple?"` and provides temple directions.

---

## 📱 Mobile-First Accessibility Features

- **Designed for 360px Width:** Optimized for single-hand mobile use.
- **Large Readability Fonts:** Minimum 18px body font so elderly pilgrims and users with low vision can read easily.
- **Two Big Microphone Buttons:** Dedicated **Person A** (Orange) and **Person B** (Cyan) buttons, so it is always clear whose turn it is to speak.
- **Animated Listening Waveform:** Immediate visual feedback when the microphone is active.
- **Tap-to-Edit & 2-Second Safety Window:** Displays recognized words with a 2-second countdown before translating, allowing users to correct any misheard words with a single tap.
- **Repeat Translation Button:** Replays the last spoken translation aloud with one tap.
- **Uncertainty Warning Icon:** Flags doubtful or ambiguous translations with ⚠️ *"I'm not fully sure about this translation."*

---

## 🛡️ Error Handling & Fallbacks

Meanly implements friendly, graceful responses for all real-world conditions:

| Scenario | Behavior & Message |
| :--- | :--- |
| **Background Noise / Unclear Audio** | Shows *"I couldn't hear that clearly. Please move closer and try again."* After 2 failed attempts, automatically reveals the manual text box. |
| **Silence for 5 Seconds** | Stops listening and prompts: *"I didn't hear anything. Tap the mic to try again."* |
| **Unsupported Browser (e.g., Firefox)** | Prompts: *"Voice input works best in Google Chrome. You can type your message below."* and opens the text drawer. |
| **Microphone Permission Denied** | Informs: *"Microphone permission denied. Please allow microphone access in your browser settings to use voice input."* |
| **Missing Device Voice (TTS)** | If the user's OS lacks a voice for Telugu or Bengali, notifies: *"Your device has no voice for this language. The translation is shown on screen."* (never fails silently). |
| **Misheard Words** | Always displays the recognized text with an **Edit** button. Editing replaces the old translation with a fresh, re-evaluated one. |
| **Network or Backend Outage** | Shows *"Something went wrong. Tap to try again."* while preserving the chat history. |

---

## 🌐 Supported Browsers

- **Google Chrome (Recommended):** Best experience. Has native Web Speech API recognition and multi-language speech synthesis.
- **Microsoft Edge:** Fully supported with built-in speech recognition and synthesis.
- **Brave / Chromium:** Fully supported (ensure microphone permissions are granted).
- **Firefox / Safari:** Web Speech recognition may be limited on desktop platforms; Meanly automatically provides the accessible text fallback drawer.

---

## ⚠️ Known Limitations & Disclaimers

1. **Voice Synthesis Availability:** Telugu (`te-IN`) and Bengali (`bn-IN`) speech synthesis voices depend on the host operating system or browser TTS engine. If a device lacks speech packs for these languages, Meanly presents the translated text visually with a friendly alert.
2. **Dialect Nuances:** Spoken accents, regional dialects, and heavy market background noise can affect automatic speech recognition accuracy. Always verify the on-screen recognized text before translating.
3. **Legal & Medical Notice:** Meanly is built for everyday travel, pilgrim assistance, and market conversations. **Not for medical or legal use.**
