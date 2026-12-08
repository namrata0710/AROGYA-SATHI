import React from 'react';
import type { HealthTopic } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { X, AlertTriangle, ShieldCheck, Home, Stethoscope, Info } from 'lucide-react';
import { TTSPlayer } from './TTSPlayer';

interface HealthArticleModalProps {
  topic: HealthTopic;
  onClose: () => void;
}

export const HealthArticleModal: React.FC<HealthArticleModalProps> = ({ topic, onClose }) => {
  const { language, t } = useLanguage();

  const titleText = topic.title[language] || topic.title.en;
  const descText = topic.description[language] || topic.description.en;
  const symptoms = topic.symptoms[language] || topic.symptoms.en;
  const prevention = topic.prevention[language] || topic.prevention.en;
  const actions = topic.actions[language] || topic.actions.en;
  const whenToSeekHelp = topic.whenToSeekHelp[language] || topic.whenToSeekHelp.en;
  const warningText = topic.warning[language] || topic.warning.en;

  const fullTextToSpeak = `${titleText}. ${descText}. Symptoms include: ${symptoms.join(
    ', '
  )}. Prevention steps: ${prevention.join('. ')}. At home care: ${actions.join(
    '. '
  )}. When to seek medical help: ${whenToSeekHelp.join('. ')}. Warning: ${warningText}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-teal-800 text-white flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="text-4xl bg-white/10 p-2 rounded-2xl">{topic.icon}</span>
            <div>
              <span className="bg-amber-400 text-teal-950 font-bold text-[10px] sm:text-xs px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                {topic.category}
              </span>
              <h2 className="text-xl sm:text-2xl font-black mt-1 leading-tight">{titleText}</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-white/80 hover:bg-white/20 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
          {/* TTS Player Bar */}
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-950">
              <span>🔊 Listen to full article in your language</span>
            </div>
            <TTSPlayer textToSpeak={fullTextToSpeak} title={titleText} />
          </div>

          {/* Section 1: What is it? */}
          <div className="space-y-2">
            <h3 className="text-lg font-black text-teal-900 flex items-center gap-2 border-b border-teal-100 pb-1">
              <Info className="w-5 h-5 text-teal-600" /> {t('whatIsIt')}
            </h3>
            <p className="text-slate-700 leading-relaxed text-sm sm:text-base bg-slate-50 p-4 rounded-2xl border border-slate-100 font-medium">
              {descText}
            </p>
          </div>

          {/* Section 2: Common Symptoms */}
          {symptoms && symptoms.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-lg font-black text-rose-900 flex items-center gap-2 border-b border-rose-100 pb-1">
                <AlertTriangle className="w-5 h-5 text-rose-600" /> {t('commonSymptoms')}
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {symptoms.map((symptom, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 bg-rose-50/60 p-3 rounded-xl border border-rose-100 text-xs sm:text-sm text-slate-800 font-medium"
                  >
                    <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0 mt-1.5" />
                    <span>{symptom}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Section 3: How to Prevent It */}
          {prevention && prevention.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-lg font-black text-teal-900 flex items-center gap-2 border-b border-teal-100 pb-1">
                <ShieldCheck className="w-5 h-5 text-teal-600" /> {t('howToPrevent')}
              </h3>
              <div className="space-y-2">
                {prevention.map((prev, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 bg-teal-50/60 p-3.5 rounded-xl border border-teal-100/80 text-xs sm:text-sm text-slate-800"
                  >
                    <span className="w-6 h-6 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      ✓
                    </span>
                    <span className="font-semibold">{prev}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 4: What You Can Do at Home */}
          {actions && actions.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2 border-b border-slate-200 pb-1">
                <Home className="w-5 h-5 text-amber-600" /> {t('whatYouCanDo')}
              </h3>
              <ul className="space-y-2">
                {actions.map((action, idx) => (
                  <li
                    key={idx}
                    className="bg-amber-50/40 p-3 rounded-xl border border-amber-200/60 text-xs sm:text-sm text-slate-800 font-medium flex items-start gap-2"
                  >
                    <span className="text-amber-600 font-bold">•</span>
                    <span>{action}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Section 5: When to Seek Medical Help */}
          {whenToSeekHelp && whenToSeekHelp.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-lg font-black text-red-900 flex items-center gap-2 border-b border-red-200 pb-1">
                <Stethoscope className="w-5 h-5 text-red-600" /> {t('whenToSeekHelp')}
              </h3>
              <div className="bg-red-50 p-4 rounded-2xl border border-red-200 space-y-2 text-xs sm:text-sm text-red-950">
                {whenToSeekHelp.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2 font-bold">
                    <span className="text-red-600">🚨</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 6: Important Warning Note */}
          <div className="bg-amber-100/70 p-4 rounded-2xl border border-amber-300 text-amber-950 text-xs sm:text-sm space-y-1">
            <h4 className="font-black uppercase tracking-wider text-amber-900">
              ⚠️ {t('importantNote')}
            </h4>
            <p className="font-medium leading-relaxed">{warningText}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
