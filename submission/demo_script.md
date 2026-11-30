# Meanly – Video Demo Script & Shot List

> **Target Duration:** 2 minutes 30 seconds (Hard limit: 3 minutes)  
> **Format:** Screen recording with voiceover narration and microphone audio capture.

---

## 📋 Pre-Recording Checklist
Before starting your screen recorder (OBS, Loom, QuickTime, etc.):
- [ ] **Browser:** Google Chrome (recommended for full Web Speech API and SpeechSynthesis support).
- [ ] **URL:** Open `http://localhost:3000` in a full-width desktop browser window or mobile emulation mode (minimum 360px wide).
- [ ] **Microphone Permission:** Verify microphone permissions are granted for `http://localhost:3000`.
- [ ] **Audio Setup:** Turn speaker volume up so browser speech output (`speechSynthesis`) is clearly audible in the video.
- [ ] **Environment:** Quiet room to minimize extraneous background noise.
- [ ] **Clean Desktop:** Close unnecessary tabs, bookmark bars, and messaging apps to prevent popups.
- [ ] **Initial State:** Fresh conversation view (click "New Chat" if previous messages exist).

---

## 🎬 Shot List & Narration Flow

### 0:00 – 0:15 | Scene 1: The Core Problem (15 seconds)
- **Visual:** Camera on speaker or full-screen intro slide, transitioning to the Meanly web interface.
- **On Screen:** Clean Meanly interface at `http://localhost:3000`.
- **Narration (Spoken):**  
  *"Every single day in India, hundreds of millions of travellers, pilgrims, and migrant workers arrive in cities where nobody speaks their language. Traditional translators translate instantly without checking intent, causing chaos when words have multiple meanings. Meet Meanly: a voice-first assistant that understands before translating."*

---

### 0:15 – 0:35 | Scene 2: Main Screen & Zero-Key Demo Banner (20 seconds)
- **Visual:** Cursor highlights the top of the interface.
- **On Screen:**
  - Person A dropdown (`Telugu`), Person B dropdown (`Bengali`).
  - Friendly status banner: `"AI key not set. Running in demo mode with built-in travel phrases."`
  - Two large dedicated microphone buttons at the bottom.
- **Action:** Point cursor to the language selectors and status banner.
- **Narration (Spoken):**  
  *"Here is the Meanly interface. Notice the top banner: Meanly starts instantly with zero API keys and no configuration, running in an offline travel demo mode with built-in Indian travel phrases. Notice the bottom: two large, distinct microphone buttons for Person A and Person B, making it completely effortless for elderly users and travellers."*

---

### 0:35 – 1:05 | Scene 3: Telugu to Bengali Exchange (30 seconds)
- **Visual:** Person A speaks Telugu; Meanly translates to Bengali and speaks aloud.
- **Action:**
  1. Click the **"⚡ Try a sample"** button under Person A (`Telugu`).
  2. The input fills with `"ఈ ధర ఎంత?"` (How much is this?).
  3. The recognized words appear on screen. After the 2-second safety window, Meanly translates.
  4. Meanly displays the Bengali translation: *"এটার দাম কত? কত টাকা?"* and speaks it aloud in Bengali.
  5. *(Optional)* Click Person A's real mic and speak `"Idi entha"` to demonstrate live voice recognition.
- **Narration (Spoken):**  
  *"Let's test an everyday shopping scenario. Person A speaks Telugu. We tap 'Try a sample'—or simply tap the mic and speak. Meanly shows the spoken Telugu text, translates it into Bengali, and immediately speaks the translation aloud so the Bengali shopkeeper hears it without needing to read Telugu script."*

---

### 1:05 – 1:40 | Scene 4: The Signature "Kal" Clarification Check (35 seconds)
- **Visual:** Person A switches language to Hindi; triggers ambiguity clarification.
- **Action:**
  1. Select Person A language as **Hindi (`hi-IN`)**.
  2. Click **"⚡ Try a sample"** (or tap Person A mic and say: *"Kal bus kahan milegi?"*).
  3. Meanly pauses and immediately triggers the **Meaning Check** modal!
  4. Meanly speaks aloud in Hindi: *"क्या आपका मतलब बीते हुए कल से है या आने वाले कल से?"*
  5. The screen displays two big high-contrast buttons: **"Yesterday (बीता हुआ कल)"** and **"Tomorrow (आने वाला कल)"**.
  6. Click **"Tomorrow"**.
  7. Meanly translates to Bengali: *"আগামীকাল বাস কোথায় পাওয়া যাবে?"* and speaks it aloud!
- **Narration (Spoken):**  
  *"Now watch what happens with an ambiguous sentence. In Hindi, 'kal' can mean yesterday or tomorrow. When Person A asks 'Kal bus kahan milegi?', instead of guessing, Meanly stops and asks one short clarification question aloud: 'Did you mean yesterday or tomorrow?' Person A simply taps 'Tomorrow', and Meanly translates the resolved meaning into Bengali with 100% accuracy."*

---

### 1:40 – 2:00 | Scene 5: Person B Replies & Two-Way Flow (20 seconds)
- **Visual:** Person B (Bengali speaker) responds to Person A.
- **Action:**
  1. Click **"⚡ Try a sample"** under Person B (`Bengali`).
  2. Bengali sample `"জল কোথায় পাওয়া যাবে?"` is processed.
  3. Meanly speaks the translated Telugu response aloud: *"తాగే మంచినీళ్ళు ఎక్కడ దొరుకుతాయి?"*
  4. Click the small **"🔊 Replay"** button on the message bubble to demonstrate audio replay.
- **Narration (Spoken):**  
  *"Now Person B taps their cyan microphone and replies in Bengali. Meanly translates back to Telugu and speaks it aloud to Person A. If anyone missed the audio, tapping the Replay button speaks the translation again."*

---

### 2:00 – 2:20 | Scene 6: Error Handling & Tap-to-Edit Correction (20 seconds)
- **Visual:** Demonstrating graceful error handling and text editing.
- **Action:**
  1. Tap Person A mic and stay silent for 5 seconds.
  2. Meanly automatically stops and shows: *"I didn't hear anything. Tap the mic to try again."*
  3. Click the **"✏️ Edit"** button on an existing bubble, change a word in the modal, and click **"Save & Translate"**.
  4. Meanly automatically re-runs understanding and replaces the translation in-place!
- **Narration (Spoken):**  
  *"Meanly handles real-world transit noise gracefully. If a user stays silent for 5 seconds, it gently prompts them to try again. If background market noise causes a misheard word, users can tap 'Edit' at any time to correct the text and re-translate instantly."*

---

### 2:20 – 2:35 | Scene 7: Zero-Key Demo vs Live Gemini Mode (15 seconds)
- **Visual:** Cursor points back to the top status banner and architecture.
- **Narration (Spoken):**  
  *"Meanly was built with resilience at its core. It runs completely offline out of the box with `docker compose up --build`, requiring zero secret keys. By adding a single `GEMINI_API_KEY` in the environment, Meanly seamlessly upgrades to Live AI mode for open-domain multilingual conversation, while keeping all keys secure on the backend."*

---

### 2:35 – 2:45 | Scene 8: Closing & Call to Action (10 seconds)
- **Visual:** Display GitHub repository link on screen (`https://github.com/msr-star/Project1`).
- **Narration (Spoken):**  
  *"Meanly brings voice-first communication, dignity, and understanding to millions of everyday Indian travellers. The entire codebase is open-source and ready to run. Thank you!"*

---

## ⏱️ Total Run Time: 2 Minutes 40 Seconds (Well under 3-minute limit)
