/**
 * OFFLINE HEALTH - Speech & Voice Interaction Service
 * Web Speech API Support for English, Kannada (kn-IN), and Hindi (hi-IN)
 * Full Voice Recognition & Text-To-Speech (TTS) with Offline Fallback Checks
 */

export class SpeechService {
  /**
   * Check if browser supports Speech Recognition
   */
  static isSpeechRecognitionSupported() {
    return typeof window !== 'undefined' &&
      Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  /**
   * Check if browser supports Speech Synthesis (TTS)
   */
  static isSpeechSynthesisSupported() {
    return typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  /**
   * Get BCP-47 language tag
   */
  static getLanguageCode(lang) {
    switch (lang) {
      case 'kn': return 'kn-IN';
      case 'hi': return 'hi-IN';
      case 'en':
      default:
        return 'en-IN';
    }
  }

  /**
   * Start Voice Dictation
   * Returns a cleanup function that aborts recognition
   */
  static startListening({ language = 'en', onResult, onError, onEnd }) {
    if (!this.isSpeechRecognitionSupported()) {
      onError && onError('Speech recognition is not supported in this browser. Please use text input.');
      return () => {};
    }

    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRec();

    recognition.lang = this.getLanguageCode(language);
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript && onResult) {
        onResult(transcript);
      }
    };

    recognition.onerror = (event) => {
      console.warn('[SpeechService] Recognition error:', event.error);
      if (event.error === 'not-allowed') {
        onError && onError('Microphone access was denied. Please allow microphone permissions in browser.');
      } else if (event.error === 'no-speech') {
        onError && onError('No speech detected. Please speak clearly into the microphone.');
      } else {
        onError && onError(`Voice recognition error: ${event.error}`);
      }
    };

    recognition.onend = () => {
      onEnd && onEnd();
    };

    try {
      recognition.start();
    } catch (err) {
      onError && onError('Failed to start microphone: ' + err.message);
      onEnd && onEnd();
    }

    return () => {
      try {
        recognition.abort();
      } catch {}
    };
  }

  /**
   * Read aloud text via SpeechSynthesis
   */
  static speak({ text, language = 'en', onStart, onEnd, onError }) {
    if (!this.isSpeechSynthesisSupported()) {
      onError && onError('Speech synthesis is not supported in this browser.');
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    // Clean markdown formatting characters for natural speech
    const cleanSpeechText = text
      .replace(/###|\*\*|\*|#|---|`|_/g, ' ')
      .replace(/\[Source.*?\]/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .trim();

    if (!cleanSpeechText) return;

    const utterance = new SpeechSynthesisUtterance(cleanSpeechText);
    utterance.lang = this.getLanguageCode(language);
    utterance.rate = 0.95; // Slightly slower for clear rural clinical instructions
    utterance.pitch = 1.0;

    // Pick best matching voice
    const voices = window.speechSynthesis.getVoices();
    const targetLang = this.getLanguageCode(language);
    const matchedVoice = voices.find(v => v.lang.startsWith(targetLang) || v.lang.startsWith(language));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => onStart && onStart();
    utterance.onend = () => onEnd && onEnd();
    utterance.onerror = (err) => {
      console.warn('[SpeechService] Synthesis error:', err);
      onError && onError(err);
      onEnd && onEnd();
    };

    window.speechSynthesis.speak(utterance);
  }

  /**
   * Stop any current speech playback
   */
  static stopSpeaking() {
    if (this.isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
  }
}
