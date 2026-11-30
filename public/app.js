/**
 * Meanly – Understand Before Translating
 * Frontend Application Controller
 * 
 * Features:
 * - Web Speech API (SpeechRecognition / webkitSpeechRecognition)
 * - Browser SpeechSynthesis (TTS) with voice availability checks
 * - Ambiguity handling & 1-question clarification dialogues
 * - Tap-to-edit with 2-second auto-continue countdown
 * - Low-confidence / noise retry tracking with fallback text box
 * - Offline demo banner and live status sync
 */

(() => {
  'use strict';

  // =========================================================================
  // Application State
  // =========================================================================
  const state = {
    mode: 'demo', // 'live' | 'demo'
    personALang: 'te-IN',
    personBLang: 'bn-IN',
    currentSpeaker: 'A', // 'A' | 'B'
    isListening: false,
    failedListenAttempts: 0,
    lastSpokenTranslation: null, // { text: '', lang: '' }
    messages: [], // Array of message objects
    silenceTimer: null,
    countdownTimer: null,
    activeEditMessageId: null,
    recognitionInstance: null,
    speechSynthesisAvailable: ('speechSynthesis' in window)
  };

  // Language display labels and voice codes
  const LANG_CONFIG = {
    'te-IN': { name: 'Telugu', nativeName: 'తెలుగు', code: 'te', ttsLocale: 'te-IN' },
    'hi-IN': { name: 'Hindi', nativeName: 'हिन्दी', code: 'hi', ttsLocale: 'hi-IN' },
    'bn-IN': { name: 'Bengali', nativeName: 'বাংলা', code: 'bn', ttsLocale: 'bn-IN' },
    'en-IN': { name: 'English', nativeName: 'English (IN)', code: 'en', ttsLocale: 'en-IN' }
  };

  // Sample sentences for quick testing and microphone-free demo recording
  const SAMPLE_PHRASES = {
    'hi-IN': 'Kal bus kahan milegi?',
    'te-IN': 'ఈ ధర ఎంత?',
    'bn-IN': 'জল কোথায় পাওয়া যাবে?',
    'en-IN': 'Where is the temple?'
  };

  // =========================================================================
  // DOM Elements
  // =========================================================================
  const el = {
    personALang: document.getElementById('personALang'),
    personBLang: document.getElementById('personBLang'),
    swapLanguagesBtn: document.getElementById('swapLanguagesBtn'),
    statusBanner: document.getElementById('statusBanner'),
    bannerText: document.getElementById('bannerText'),
    activityPill: document.getElementById('activityPill'),
    activityIcon: document.getElementById('activityIcon'),
    activityMessage: document.getElementById('activityMessage'),

    chatContainer: document.getElementById('chatContainer'),
    emptyState: document.getElementById('emptyState'),
    messageList: document.getElementById('messageList'),

    listeningIndicator: document.getElementById('listeningIndicator'),
    interimText: document.getElementById('interimText'),
    cancelListenBtn: document.getElementById('cancelListenBtn'),

    textFallbackDrawer: document.getElementById('textFallbackDrawer'),
    fallbackSpeakerTitle: document.getElementById('fallbackSpeakerTitle'),
    textFallbackForm: document.getElementById('textFallbackForm'),
    textFallbackInput: document.getElementById('textFallbackInput'),
    closeFallbackBtn: document.getElementById('closeFallbackBtn'),

    repeatLastBtn: document.getElementById('repeatLastBtn'),
    toggleTextBtn: document.getElementById('toggleTextBtn'),
    newChatBtn: document.getElementById('newChatBtn'),

    micBtnA: document.getElementById('micBtnA'),
    micBtnB: document.getElementById('micBtnB'),
    micLangLabelA: document.getElementById('micLangLabelA'),
    micLangLabelB: document.getElementById('micLangLabelB'),
    sampleBtnA: document.getElementById('sampleBtnA'),
    sampleBtnB: document.getElementById('sampleBtnB'),

    clarificationModal: document.getElementById('clarificationModal'),
    clarificationTitle: document.getElementById('clarificationTitle'),
    clarificationSpeakerQ: document.getElementById('clarificationSpeakerQ'),
    clarificationOptions: document.getElementById('clarificationOptions'),

    editModal: document.getElementById('editModal'),
    editModalInput: document.getElementById('editModalInput'),
    cancelEditBtn: document.getElementById('cancelEditBtn'),
    saveEditBtn: document.getElementById('saveEditBtn'),

    clearConfirmModal: document.getElementById('clearConfirmModal'),
    cancelClearBtn: document.getElementById('cancelClearBtn'),
    confirmClearBtn: document.getElementById('confirmClearBtn')
  };

  // =========================================================================
  // Initialization & Status Check
  // =========================================================================
  async function init() {
    setupEventListeners();
    updateLanguageLabels();
    checkSpeechSupport();
    await fetchServerStatus();
  }

  async function fetchServerStatus() {
    try {
      const res = await fetch('/api/status');
      if (res.ok) {
        const data = await res.json();
        state.mode = data.mode;
        if (data.mode === 'live') {
          el.statusBanner.className = 'status-banner banner-live';
          el.bannerText.textContent = `Live AI mode active with ${data.provider || 'Gemini'}`;
        } else {
          el.statusBanner.className = 'status-banner banner-demo';
          el.bannerText.textContent = 'AI key not set. Running in demo mode with built-in travel phrases.';
        }
      } else {
        fallbackToDemoBanner();
      }
    } catch (e) {
      fallbackToDemoBanner();
    }
  }

  function fallbackToDemoBanner() {
    el.statusBanner.className = 'status-banner banner-demo';
    el.bannerText.textContent = 'AI key not set. Running in demo mode with built-in travel phrases.';
  }

  function checkSpeechSupport() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showActivity('⚠️', 'Voice input works best in Google Chrome. You can type your message below.', 6000);
      showTextFallback(true);
    }
  }

  // =========================================================================
  // Activity / Notice Pill Helper
  // =========================================================================
  let activityTimeout = null;
  function showActivity(icon, message, autoHideMs = 0) {
    if (activityTimeout) clearTimeout(activityTimeout);
    el.activityIcon.textContent = icon;
    el.activityMessage.textContent = message;
    el.activityPill.classList.remove('hidden');

    if (autoHideMs > 0) {
      activityTimeout = setTimeout(() => {
        el.activityPill.classList.add('hidden');
      }, autoHideMs);
    }
  }

  function hideActivity() {
    if (activityTimeout) clearTimeout(activityTimeout);
    el.activityPill.classList.add('hidden');
  }

  // =========================================================================
  // Speech Synthesis (TTS) Helper
  // =========================================================================
  function getBestVoiceForLocale(locale) {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    const langPrefix = locale.split('-')[0].toLowerCase();

    // Exact locale match (e.g. te-IN)
    let matched = voices.find(v => v.lang && v.lang.replace('_', '-').toLowerCase() === locale.toLowerCase());
    if (matched) return matched;

    // Prefix match (e.g. te, hi, bn)
    matched = voices.find(v => v.lang && v.lang.toLowerCase().startsWith(langPrefix));
    if (matched) return matched;

    return null;
  }

  // Pre-load voices if browser loads them asynchronously
  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = () => {
      // Voices loaded/updated by browser
      getBestVoiceForLocale(state.personALang);
      getBestVoiceForLocale(state.personBLang);
    };
  }

  function speakText(text, langLocale) {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window)) {
        showActivity('🔇', 'Speech synthesis is not supported on this browser.', 4000);
        return resolve(false);
      }

      window.speechSynthesis.cancel(); // Stop any pending speech

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = langLocale;
      utterance.rate = 0.95; // Slightly slower for elder accessibility

      const voice = getBestVoiceForLocale(langLocale);
      if (voice) {
        utterance.voice = voice;
      } else {
        const langConfig = LANG_CONFIG[langLocale] || { name: 'this language' };
        showActivity('📢', `Your device has no voice for this language. The translation is shown on screen.`, 5000);
      }

      utterance.onend = () => resolve(true);
      utterance.onerror = (e) => {
        console.warn('Speech synthesis error:', e);
        resolve(false);
      };

      window.speechSynthesis.speak(utterance);
    });
  }

  // =========================================================================
  // Speech Recognition (STT) Controller
  // =========================================================================
  function startListening(speaker) {
    // If translation or question is currently speaking, cancel it immediately
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showActivity('⚠️', 'Voice input works best in Google Chrome. You can type your message below.', 6000);
      showTextFallback(true, speaker);
      return;
    }

    // If already listening on any mic, stop it first before starting
    if (state.isListening) {
      stopListening();
    }

    state.currentSpeaker = speaker;
    const speakerLang = speaker === 'A' ? state.personALang : state.personBLang;
    const speakerLangInfo = LANG_CONFIG[speakerLang];

    try {
      const recognition = new SpeechRecognition();
      state.recognitionInstance = recognition;
      recognition.lang = speakerLang;
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.maxAlternatives = 1;

      let finalTranscript = '';
      let speechConfidence = 1.0;
      let hasReceivedSpeech = false;

      // Update UI for listening state
      state.isListening = true;
      updateMicButtonsUI();
      el.listeningIndicator.classList.remove('hidden');
      el.interimText.textContent = `Listening in ${speakerLangInfo.name}...`;
      showActivity('🎙️', `Person ${speaker} is speaking (${speakerLangInfo.name})...`);

      // 5-second silence timeout watchdog
      resetSilenceTimer();

      function resetSilenceTimer() {
        if (state.silenceTimer) clearTimeout(state.silenceTimer);
        state.silenceTimer = setTimeout(() => {
          if (state.isListening && !hasReceivedSpeech) {
            stopListening();
            showActivity('⏳', "I didn't hear anything. Tap the mic to try again.", 5000);
          }
        }, 5000);
      }

      recognition.onresult = (event) => {
        hasReceivedSpeech = true;
        resetSilenceTimer();

        let interim = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const item = event.results[i];
          if (item.isFinal) {
            finalTranscript += item[0].transcript;
            if (typeof item[0].confidence === 'number' && item[0].confidence > 0) {
              speechConfidence = item[0].confidence;
            }
          } else {
            interim += item[0].transcript;
          }
        }

        el.interimText.textContent = finalTranscript || interim || 'Listening...';
      };

      recognition.onerror = (event) => {
        console.warn('SpeechRecognition error:', event.error);
        if (state.silenceTimer) clearTimeout(state.silenceTimer);
        stopListening();

        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          showActivity('🚫', 'Microphone permission denied. Please allow microphone access in your browser settings to use voice input.', 7000);
        } else if (event.error === 'no-speech') {
          showActivity('⏳', "I didn't hear anything. Tap the mic to try again.", 5000);
        } else if (event.error === 'audio-capture') {
          showActivity('⚠️', "I couldn't hear that clearly. Please move closer and try again.", 5000);
          handleFailedSpeechAttempt(speaker);
        } else {
          showActivity('⚠️', "I couldn't hear that clearly. Please move closer and try again.", 5000);
          handleFailedSpeechAttempt(speaker);
        }
      };

      recognition.onend = () => {
        if (state.silenceTimer) clearTimeout(state.silenceTimer);
        const wasListening = state.isListening;
        stopListening();

        if (wasListening && finalTranscript.trim().length > 0) {
          state.failedListenAttempts = 0; // Reset noise failure count
          handleSpeechFinished(finalTranscript.trim(), speaker, speechConfidence);
        } else if (wasListening && !hasReceivedSpeech) {
          // Handled by silence or error
        }
      };

      recognition.start();
    } catch (err) {
      console.error('Error starting recognition:', err);
      stopListening();
      showActivity('⚠️', 'Could not open microphone. Try typing below.', 5000);
      showTextFallback(true, speaker);
    }
  }

  function stopListening() {
    if (state.silenceTimer) clearTimeout(state.silenceTimer);
    state.isListening = false;
    if (state.recognitionInstance) {
      try {
        state.recognitionInstance.abort();
      } catch (e) {}
      state.recognitionInstance = null;
    }
    updateMicButtonsUI();
    el.listeningIndicator.classList.add('hidden');
    hideActivity();
  }

  function handleFailedSpeechAttempt(speaker) {
    state.failedListenAttempts++;
    if (state.failedListenAttempts >= 2) {
      showActivity('⌨️', "Revealing text box as fallback.", 4000);
      showTextFallback(true, speaker);
    }
  }

  function updateMicButtonsUI() {
    el.micBtnA.classList.remove('listening');
    el.micBtnB.classList.remove('listening');

    if (state.isListening) {
      if (state.currentSpeaker === 'A') {
        el.micBtnA.classList.add('listening');
      } else {
        el.micBtnB.classList.add('listening');
      }
    }
  }

  // =========================================================================
  // Speech Post-Processing & 2-Second Auto-Continue
  // =========================================================================
  function handleSpeechFinished(rawText, speaker, confidence) {
    const sourceLang = speaker === 'A' ? state.personALang : state.personBLang;
    const targetLang = speaker === 'A' ? state.personBLang : state.personALang;

    const messageId = 'msg_' + Date.now();
    const messageObj = {
      id: messageId,
      speaker: speaker,
      sourceLang: sourceLang,
      targetLang: targetLang,
      originalText: rawText,
      confidence: confidence,
      translation: '',
      englishMeaning: '',
      uncertain: false,
      status: 'reviewing' // 'reviewing' -> 'understanding' -> 'translating' -> 'ready'
    };

    state.messages.push(messageObj);
    renderMessages();
    scrollToBottom();

    // 2-second countdown before auto-continuing, allowing user to tap "Edit"
    let secondsLeft = 2;
    updateCountdownUI(messageId, secondsLeft);

    state.countdownTimer = setInterval(() => {
      secondsLeft--;
      if (secondsLeft > 0) {
        updateCountdownUI(messageId, secondsLeft);
      } else {
        clearInterval(state.countdownTimer);
        state.countdownTimer = null;
        removeCountdownUI(messageId);
        processUnderstandingFlow(messageId);
      }
    }, 1000);
  }

  function updateCountdownUI(messageId, seconds) {
    const bubble = document.getElementById(messageId);
    if (!bubble) return;
    let badge = bubble.querySelector('.countdown-badge');
    if (!badge) {
      badge = document.createElement('div');
      badge.className = 'countdown-badge';
      bubble.querySelector('.original-text-section').appendChild(badge);
    }
    badge.innerHTML = `⏱️ Translating in ${seconds}s (Tap Edit to change)`;
  }

  function removeCountdownUI(messageId) {
    const bubble = document.getElementById(messageId);
    if (!bubble) return;
    const badge = bubble.querySelector('.countdown-badge');
    if (badge) badge.remove();
  }

  // =========================================================================
  // Understanding & Translation Pipeline
  // =========================================================================
  async function processUnderstandingFlow(messageId, overrideClarifiedMeaning = null) {
    const msg = state.messages.find(m => m.id === messageId);
    if (!msg) return;

    msg.status = 'understanding';
    renderMessages();
    showActivity('🧠', 'Understanding your message...');

    try {
      const understandRes = await fetch('/api/understand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: msg.originalText,
          sourceLang: msg.sourceLang,
          targetLang: msg.targetLang,
          recognitionConfidence: msg.confidence
        })
      });

      if (!understandRes.ok) {
        throw new Error('Understand API returned error');
      }

      const understandData = await understandRes.json();

      // Check if clarification is needed and user hasn't already clarified
      if (understandData.needsClarification && understandData.clarification && !overrideClarifiedMeaning) {
        hideActivity();
        promptClarification(understandData.clarification, msg);
        return;
      }

      // Proceed to translation
      await executeTranslation(msg, overrideClarifiedMeaning || understandData.intendedMeaning);

    } catch (err) {
      console.error('Flow error:', err);
      showActivity('⚠️', 'Something went wrong. Tap to try again.', 5000);
      msg.status = 'error';
      msg.translation = 'Something went wrong. Tap to try again.';
      msg.uncertain = true;
      renderMessages();
    }
  }

  async function executeTranslation(msg, clarifiedMeaning = '') {
    msg.status = 'translating';
    renderMessages();
    showActivity('🌐', 'Translating...');

    try {
      const translateRes = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: msg.originalText,
          sourceLang: msg.sourceLang,
          targetLang: msg.targetLang,
          clarifiedMeaning: clarifiedMeaning
        })
      });

      if (!translateRes.ok) {
        throw new Error('Translate API returned error');
      }

      const translateData = await translateRes.json();

      msg.status = 'ready';
      msg.translation = translateData.translation;
      msg.englishMeaning = translateData.englishMeaning;
      msg.uncertain = Boolean(translateData.uncertain);
      msg.unmatchedDemo = Boolean(translateData.unmatchedDemo);
      renderMessages();
      scrollToBottom();

      if (msg.unmatchedDemo) {
        showActivity('ℹ️', 'Demo mode: phrase not in offline phrasebook.', 3500);
      } else {
        showActivity('✅', 'Translation ready.', 2500);
      }

      // Save as last spoken translation for Repeat button only if actually translated
      if (!msg.unmatchedDemo && msg.translation) {
        state.lastSpokenTranslation = {
          text: msg.translation,
          lang: msg.targetLang
        };
        el.repeatLastBtn.disabled = false;
        await speakText(msg.translation, msg.targetLang);
      }

    } catch (err) {
      console.error('Translation error:', err);
      showActivity('⚠️', 'Something went wrong. Tap to try again.', 5000);
      msg.status = 'error';
      msg.translation = 'Something went wrong. Tap to try again.';
      msg.uncertain = true;
      renderMessages();
    }
  }

  // =========================================================================
  // Clarification Dialog
  // =========================================================================
  function promptClarification(clarification, msg) {
    el.clarificationTitle.textContent = clarification.question;
    el.clarificationSpeakerQ.textContent = clarification.speakerQuestion || '';
    el.clarificationOptions.innerHTML = '';

    // Speak question aloud in speaker's language!
    if (clarification.speakerQuestion) {
      speakText(clarification.speakerQuestion, msg.sourceLang);
    } else {
      speakText(clarification.question, 'en-IN');
    }

    clarification.options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'clarify-option-btn';
      btn.textContent = opt.label;
      btn.addEventListener('click', () => {
        closeClarificationModal();
        processUnderstandingFlow(msg.id, opt.meaning);
      });
      el.clarificationOptions.appendChild(btn);
    });

    el.clarificationModal.classList.remove('hidden');
  }

  function closeClarificationModal() {
    el.clarificationModal.classList.add('hidden');
  }

  // =========================================================================
  // Tap-to-Edit Spoken Text
  // =========================================================================
  function openEditModal(messageId) {
    if (state.countdownTimer) {
      clearInterval(state.countdownTimer);
      state.countdownTimer = null;
    }
    removeCountdownUI(messageId);

    const msg = state.messages.find(m => m.id === messageId);
    if (!msg) return;

    state.activeEditMessageId = messageId;
    el.editModalInput.value = msg.originalText;
    el.editModal.classList.remove('hidden');
    el.editModalInput.focus();
  }

  function closeEditModal() {
    el.editModal.classList.add('hidden');
    state.activeEditMessageId = null;
  }

  function saveEditedText() {
    const newText = el.editModalInput.value.trim();
    if (!newText || !state.activeEditMessageId) {
      closeEditModal();
      return;
    }

    const msg = state.messages.find(m => m.id === state.activeEditMessageId);
    if (msg) {
      msg.originalText = newText;
      closeEditModal();
      // Re-run understanding and translation, replacing old translation
      processUnderstandingFlow(msg.id);
    }
  }

  // =========================================================================
  // Text Fallback Drawer
  // =========================================================================
  function showTextFallback(show, speaker = null) {
    if (speaker) state.currentSpeaker = speaker;
    if (show) {
      const lang = state.currentSpeaker === 'A' ? state.personALang : state.personBLang;
      const langName = LANG_CONFIG[lang]?.name || 'Unknown';
      el.fallbackSpeakerTitle.textContent = `Type for Person ${state.currentSpeaker} (${langName})`;
      el.textFallbackDrawer.classList.remove('hidden');
      el.textFallbackInput.focus();
    } else {
      el.textFallbackDrawer.classList.add('hidden');
    }
  }

  function handleFallbackSubmit(e) {
    e.preventDefault();
    const text = el.textFallbackInput.value.trim();
    if (!text) return;

    el.textFallbackInput.value = '';
    showTextFallback(false);

    handleSpeechFinished(text, state.currentSpeaker, 1.0);
  }

  // Sample sentence helper for testing and mic-free use
  function triggerSampleSentence(speaker) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (state.isListening) {
      stopListening();
    }

    state.currentSpeaker = speaker;
    const lang = speaker === 'A' ? state.personALang : state.personBLang;
    const sampleText = SAMPLE_PHRASES[lang] || SAMPLE_PHRASES['hi-IN'];
    handleSpeechFinished(sampleText, speaker, 1.0);
  }

  // =========================================================================
  // Rendering Message Bubbles
  // =========================================================================
  function renderMessages() {
    if (state.messages.length === 0) {
      el.emptyState.classList.remove('hidden');
      el.messageList.innerHTML = '';
      return;
    }

    el.emptyState.classList.add('hidden');
    el.messageList.innerHTML = '';

    state.messages.forEach(msg => {
      const isPersonA = msg.speaker === 'A';
      const sourceLangInfo = LANG_CONFIG[msg.sourceLang] || { name: 'Unknown' };
      const targetLangInfo = LANG_CONFIG[msg.targetLang] || { name: 'Unknown' };

      const bubble = document.createElement('article');
      bubble.id = msg.id;
      bubble.className = `message-bubble ${isPersonA ? 'bubble-person-a' : 'bubble-person-b'}`;

      // Bubble Header
      const header = document.createElement('div');
      header.className = 'bubble-header';

      const tag = document.createElement('div');
      tag.className = 'bubble-speaker-tag';
      tag.innerHTML = `
        <span class="person-indicator ${isPersonA ? 'indicator-a' : 'indicator-b'}"></span>
        Person ${msg.speaker} (${sourceLangInfo.name}) ➔ (${targetLangInfo.name})
      `;

      const actions = document.createElement('div');
      actions.className = 'bubble-actions';

      // Edit Button
      const editBtn = document.createElement('button');
      editBtn.className = 'bubble-btn';
      editBtn.innerHTML = '✏️ Edit';
      editBtn.title = 'Edit recognised text';
      editBtn.addEventListener('click', () => openEditModal(msg.id));
      actions.appendChild(editBtn);

      // Replay Audio Button (if translation ready and was successfully translated)
      if (msg.status === 'ready' && msg.translation && !msg.unmatchedDemo) {
        const replayBtn = document.createElement('button');
        replayBtn.className = 'bubble-btn';
        replayBtn.innerHTML = '🔊 Replay';
        replayBtn.title = 'Listen to translation again';
        replayBtn.addEventListener('click', () => speakText(msg.translation, msg.targetLang));
        actions.appendChild(replayBtn);
      }

      header.appendChild(tag);
      header.appendChild(actions);
      bubble.appendChild(header);

      // Original Text Section (with tap-to-edit)
      const origSection = document.createElement('div');
      origSection.className = 'original-text-section';

      const origLabel = document.createElement('span');
      origLabel.className = 'section-label';
      origLabel.textContent = 'Spoken Words:';

      const origText = document.createElement('p');
      origText.className = 'original-text';
      origText.textContent = msg.originalText;
      origText.title = 'Tap to edit text';
      origText.addEventListener('click', () => openEditModal(msg.id));

      origSection.appendChild(origLabel);
      origSection.appendChild(origText);
      bubble.appendChild(origSection);

      // If unmatched in offline demo mode, show plain friendly info notice with no warning or fake translation
      if (msg.unmatchedDemo) {
        const infoNotice = document.createElement('div');
        infoNotice.className = 'demo-info-notice';
        infoNotice.innerHTML = `
          <span class="info-icon">ℹ️</span>
          <span class="info-text">Demo mode only knows common travel phrases. Add an API key for full translation.</span>
        `;
        bubble.appendChild(infoNotice);
      } else {
        // Translation Section
        const transSection = document.createElement('div');
        transSection.className = 'translation-section';

        const transLabel = document.createElement('span');
        transLabel.className = 'section-label';
        transLabel.textContent = `Translation (${targetLangInfo.name}):`;
        transSection.appendChild(transLabel);

        if (msg.status === 'understanding') {
          const statusP = document.createElement('p');
          statusP.className = 'translation-text';
          statusP.textContent = 'Understanding message... ⏳';
          transSection.appendChild(statusP);
        } else if (msg.status === 'translating') {
          const statusP = document.createElement('p');
          statusP.className = 'translation-text';
          statusP.textContent = 'Translating... ⏳';
          transSection.appendChild(statusP);
        } else if (msg.translation) {
          const transP = document.createElement('p');
          transP.className = 'translation-text';
          transP.textContent = msg.translation;
          transSection.appendChild(transP);

          if (msg.englishMeaning) {
            const meaningP = document.createElement('p');
            meaningP.className = 'english-meaning-text';
            meaningP.innerHTML = `<span>Meaning:</span> "${escapeHtml(msg.englishMeaning)}"`;
            transSection.appendChild(meaningP);
          }
        }

        bubble.appendChild(transSection);

        // Uncertainty Warning Banner (only if uncertain translation)
        if (msg.uncertain) {
          const warnBox = document.createElement('div');
          warnBox.className = 'uncertainty-box';
          warnBox.innerHTML = '⚠️ <span>I\'m not fully sure about this translation.</span>';
          bubble.appendChild(warnBox);
        }
      }

      el.messageList.appendChild(bubble);
    });
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }

  function scrollToBottom() {
    setTimeout(() => {
      el.chatContainer.scrollTop = el.chatContainer.scrollHeight;
    }, 50);
  }

  // =========================================================================
  // Event Listeners & Handlers
  // =========================================================================
  function setupEventListeners() {
    // Microphone buttons
    el.micBtnA.addEventListener('click', () => {
      if (state.isListening && state.currentSpeaker === 'A') {
        stopListening();
      } else {
        stopListening();
        startListening('A');
      }
    });

    el.micBtnB.addEventListener('click', () => {
      if (state.isListening && state.currentSpeaker === 'B') {
        stopListening();
      } else {
        stopListening();
        startListening('B');
      }
    });

    // Try sample sentence buttons
    if (el.sampleBtnA) {
      el.sampleBtnA.addEventListener('click', () => triggerSampleSentence('A'));
    }
    if (el.sampleBtnB) {
      el.sampleBtnB.addEventListener('click', () => triggerSampleSentence('B'));
    }

    // Language dropdowns
    el.personALang.addEventListener('change', (e) => {
      state.personALang = e.target.value;
      updateLanguageLabels();
    });

    el.personBLang.addEventListener('change', (e) => {
      state.personBLang = e.target.value;
      updateLanguageLabels();
    });

    // Swap languages button
    el.swapLanguagesBtn.addEventListener('click', () => {
      const temp = state.personALang;
      state.personALang = state.personBLang;
      state.personBLang = temp;
      el.personALang.value = state.personALang;
      el.personBLang.value = state.personBLang;
      updateLanguageLabels();
    });

    // Listening indicator cancel button
    el.cancelListenBtn.addEventListener('click', () => {
      stopListening();
    });

    // Repeat last translation
    el.repeatLastBtn.addEventListener('click', () => {
      if (state.lastSpokenTranslation && state.lastSpokenTranslation.text) {
        speakText(state.lastSpokenTranslation.text, state.lastSpokenTranslation.lang);
      }
    });

    // Toggle text fallback drawer
    el.toggleTextBtn.addEventListener('click', () => {
      const isHidden = el.textFallbackDrawer.classList.contains('hidden');
      showTextFallback(isHidden);
    });

    el.closeFallbackBtn.addEventListener('click', () => {
      showTextFallback(false);
    });

    el.textFallbackForm.addEventListener('submit', handleFallbackSubmit);

    // New conversation modal
    el.newChatBtn.addEventListener('click', () => {
      el.clearConfirmModal.classList.remove('hidden');
    });

    el.cancelClearBtn.addEventListener('click', () => {
      el.clearConfirmModal.classList.add('hidden');
    });

    el.confirmClearBtn.addEventListener('click', () => {
      state.messages = [];
      state.lastSpokenTranslation = null;
      el.repeatLastBtn.disabled = true;
      el.clearConfirmModal.classList.add('hidden');
      renderMessages();
      showActivity('🔄', 'Conversation cleared.', 2000);
    });

    // Edit modal events
    el.cancelEditBtn.addEventListener('click', closeEditModal);
    el.saveEditBtn.addEventListener('click', saveEditedText);

    // Sample phrase click
    const sampleChip = document.querySelector('.sample-chip');
    if (sampleChip) {
      sampleChip.addEventListener('click', () => {
        const phrase = sampleChip.getAttribute('data-phrase');
        el.personALang.value = 'hi-IN';
        state.personALang = 'hi-IN';
        updateLanguageLabels();
        handleSpeechFinished(phrase, 'A', 1.0);
      });
    }
  }

  function updateLanguageLabels() {
    const aConfig = LANG_CONFIG[state.personALang] || { name: 'Telugu' };
    const bConfig = LANG_CONFIG[state.personBLang] || { name: 'Bengali' };

    el.micLangLabelA.textContent = aConfig.name;
    el.micLangLabelB.textContent = bConfig.name;
  }

  // Start app on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
