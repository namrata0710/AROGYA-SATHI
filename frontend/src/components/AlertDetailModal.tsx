import React from 'react';
import type { Alert } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { X, Heart, ShieldCheck, Clock, MapPin, AlertCircle } from 'lucide-react';
import { TTSPlayer } from './TTSPlayer';

interface AlertDetailModalProps {
  alert: Alert;
  onClose: () => void;
}

export const AlertDetailModal: React.FC<AlertDetailModalProps> = ({ alert, onClose }) => {
  const { language, t } = useLanguage();
  const { toggleSaveAlert, isAlertSaved } = useApp();

  const saved = isAlertSaved(alert.id);
  const titleText = alert.title[language] || alert.title.en;
  const descText = alert.description[language] || alert.description.en;
  const preventionList = alert.prevention[language] || alert.prevention.en;

  const fullTextToSpeak = `${titleText}. Location: ${alert.location}. ${descText}. Prevention steps: ${preventionList.join(
    '. '
  )}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div
          className={`p-6 text-white flex items-start justify-between ${
            alert.severity === 'urgent'
              ? 'bg-rose-700'
              : alert.severity === 'important'
              ? 'bg-amber-600'
              : 'bg-teal-800'
          }`}
        >
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="bg-white/20 text-white font-extrabold text-xs px-2.5 py-1 rounded-full uppercase tracking-wider border border-white/30">
                {alert.category}
              </span>
              <span className="bg-amber-400 text-teal-950 font-bold text-xs px-2.5 py-1 rounded-full uppercase">
                {alert.severity} Severity
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black leading-snug">{titleText}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-white/80 hover:bg-white/20 hover:text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-slate-800">
          {/* Metadata Row */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs sm:text-sm text-slate-600">
            <div className="flex items-center gap-1.5 font-bold text-teal-800">
              <MapPin className="w-4 h-4 text-teal-600 shrink-0" />
              <span>{alert.location}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                {t('lastUpdated')}: {alert.lastUpdated}
              </span>
            </div>
          </div>

          {/* Action Row: Listen & Save */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-teal-50/60 rounded-2xl border border-teal-100">
            <TTSPlayer textToSpeak={fullTextToSpeak} title={titleText} />

            <button
              onClick={() => toggleSaveAlert(alert.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all border ${
                saved
                  ? 'bg-rose-50 border-rose-300 text-rose-700 shadow-xs'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Heart
                className={`w-5 h-5 ${saved ? 'fill-rose-600 text-rose-600' : 'text-slate-400'}`}
              />
              <span>{saved ? t('savedAlert') : t('saveAlert')}</span>
            </button>
          </div>

          {/* Detailed Description */}
          <div className="space-y-2">
            <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-teal-600" /> Summary Announcement
            </h3>
            <p className="text-slate-700 leading-relaxed text-sm sm:text-base bg-slate-50 p-4 rounded-2xl border border-slate-100">
              {descText}
            </p>
          </div>

          {/* Prevention Steps */}
          {preventionList && preventionList.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-bold text-base text-teal-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-teal-600" /> {t('preventionSteps')}
              </h3>
              <ul className="space-y-2">
                {preventionList.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 bg-teal-50/50 p-3 rounded-xl border border-teal-100/60 text-xs sm:text-sm text-slate-800"
                  >
                    <span className="w-6 h-6 rounded-full bg-teal-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="font-medium">{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Source Information */}
          <div className="pt-4 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
            <span>
              {t('sourceLabel')}: <strong className="text-slate-700">{alert.source}</strong>
            </span>
            <span className="bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded">
              {t('demoNotice')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
