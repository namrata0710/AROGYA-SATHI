import React from 'react';
import { useTTS } from '../context/TTSContext';
import { useLanguage } from '../context/LanguageContext';
import { Play, Pause, Square, VolumeX } from 'lucide-react';

interface TTSPlayerProps {
  textToSpeak: string;
  title?: string;
  inline?: boolean;
}

export const TTSPlayer: React.FC<TTSPlayerProps> = ({ textToSpeak, title = '', inline = false }) => {
  const { speak, pause, resume, stop, isSpeaking, isPaused, currentTitle, speechSupported } =
    useTTS();
  const { t } = useLanguage();

  if (!speechSupported) {
    return (
      <span className="text-xs text-slate-400 italic flex items-center gap-1">
        <VolumeX className="w-3.5 h-3.5" /> Audio not supported
      </span>
    );
  }

  const isCurrentItemPlaying = isSpeaking && currentTitle === title;

  const handleToggle = () => {
    if (isCurrentItemPlaying) {
      if (isPaused) {
        resume();
      } else {
        pause();
      }
    } else {
      speak(textToSpeak, title);
    }
  };

  return (
    <div
      className={`inline-flex items-center gap-2 ${
        inline
          ? 'bg-amber-50 text-amber-900 border border-amber-300 px-3 py-1.5 rounded-xl font-bold text-xs'
          : 'bg-teal-700 text-white px-4 py-2 rounded-xl shadow-sm hover:bg-teal-800 transition-colors'
      }`}
    >
      <button
        onClick={handleToggle}
        className="flex items-center gap-2 focus:outline-none"
        aria-label={t('listen')}
      >
        <div
          className={`w-7 h-7 rounded-full flex items-center justify-center ${
            isCurrentItemPlaying
              ? 'bg-amber-400 text-teal-950 animate-pulse'
              : 'bg-teal-600 text-white'
          }`}
        >
          {isCurrentItemPlaying && !isPaused ? (
            <Pause className="w-4 h-4 fill-current" />
          ) : (
            <Play className="w-4 h-4 fill-current ml-0.5" />
          )}
        </div>
        <span className="font-bold text-xs sm:text-sm">
          {isCurrentItemPlaying
            ? isPaused
              ? 'Paused'
              : 'Speaking...'
            : `🔊 ${t('listen')}`}
        </span>
      </button>

      {isCurrentItemPlaying && (
        <button
          onClick={stop}
          className="p-1 text-slate-300 hover:text-white rounded hover:bg-teal-900/40"
          title={t('stopListen')}
          aria-label={t('stopListen')}
        >
          <Square className="w-4 h-4 fill-current" />
        </button>
      )}
    </div>
  );
};
