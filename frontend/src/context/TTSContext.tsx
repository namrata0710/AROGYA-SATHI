import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useLanguage } from './LanguageContext';
import type { Language } from '../types';

interface TTSContextType {
  speak: (text: string, title?: string) => void;
  pause: () => void;
  resume: () => void;
  stop: () => void;
  isSpeaking: boolean;
  isPaused: boolean;
  currentText: string;
  currentTitle: string;
  speechSupported: boolean;
  voiceNotice: string | null;
  clearNotice: () => void;
}

const TTSContext = createContext<TTSContextType | undefined>(undefined);

const langToBcp47: Record<Language, { code: string; label: string }> = {
  en: { code: 'en-IN', label: 'English' },
  mr: { code: 'mr-IN', label: 'मराठी (Marathi)' },
  hi: { code: 'hi-IN', label: 'हिन्दी (Hindi)' },
  gu: { code: 'gu-IN', label: 'ગુજરાતી (Gujarati)' },
};

export const TTSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { language } = useLanguage();
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [currentText, setCurrentText] = useState<string>('');
  const [currentTitle, setCurrentTitle] = useState<string>('');
  const [speechSupported, setSpeechSupported] = useState<boolean>(true);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const updateVoices = () => {
    if ('speechSynthesis' in window) {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);
    }
  };

  useEffect(() => {
    if (!('speechSynthesis' in window)) {
      setSpeechSupported(false);
      return;
    }

    updateVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  const clearNotice = () => setVoiceNotice(null);

  const stop = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setIsPaused(false);
      setCurrentText('');
      setCurrentTitle('');
    }
  };

  const speak = (text: string, title: string = '') => {
    if (!('speechSynthesis' in window)) {
      setVoiceNotice('Audio speech synthesis is not supported on this browser.');
      return;
    }

    // Stop current speech
    window.speechSynthesis.cancel();
    setVoiceNotice(null);

    const cleanText = text.replace(/<[^>]*>?/gm, '').trim();
    if (!cleanText) return;

    const langInfo = langToBcp47[language] || langToBcp47['en'];
    const targetLangCode = langInfo.code;
    const targetPrefix = targetLangCode.split('-')[0]; // e.g. 'mr', 'hi', 'gu', 'en'

    // Retrieve current voices
    const availableVoices = voices.length > 0 ? voices : window.speechSynthesis.getVoices();

    // Find matching voice
    let selectedVoice = availableVoices.find(
      (v) => v.lang.toLowerCase() === targetLangCode.toLowerCase()
    );

    if (!selectedVoice) {
      selectedVoice = availableVoices.find((v) =>
        v.lang.toLowerCase().startsWith(targetPrefix.toLowerCase())
      );
    }

    // Fallback notice if voice is missing for the active language
    if (!selectedVoice && targetPrefix !== 'en') {
      const fallbackMsg = `${langInfo.label} voice package is not installed on your browser/device. Text remains available in ${langInfo.label}.`;
      setVoiceNotice(fallbackMsg);
      console.warn(fallbackMsg);

      // Do NOT silently speak English when Marathi/Hindi/Gujarati voice is missing
      return;
    }

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = targetLangCode;
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.rate = 0.85; // Slower for clarity & senior accessibility
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
      setCurrentText(cleanText);
      setCurrentTitle(title);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
      setCurrentText('');
      setCurrentTitle('');
    };

    utterance.onerror = (e) => {
      console.warn('Speech synthesis error:', e);
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const pause = () => {
    if ('speechSynthesis' in window && isSpeaking && !isPaused) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const resume = () => {
    if ('speechSynthesis' in window && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    }
  };

  return (
    <TTSContext.Provider
      value={{
        speak,
        pause,
        resume,
        stop,
        isSpeaking,
        isPaused,
        currentText,
        currentTitle,
        speechSupported,
        voiceNotice,
        clearNotice,
      }}
    >
      {children}
    </TTSContext.Provider>
  );
};

export const useTTS = () => {
  const context = useContext(TTSContext);
  if (!context) {
    throw new Error('useTTS must be used within a TTSProvider');
  }
  return context;
};
