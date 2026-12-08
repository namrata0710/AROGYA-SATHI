import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { mockAlerts, mockCamps, mockHealthTopics } from '../data/mockData';
import { X, Search, AlertCircle, Calendar, BookOpen, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface GlobalSearchModalProps {
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ onClose }) => {
  const { language, t } = useLanguage();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const trimmed = query.trim().toLowerCase();

  const matchedAlerts = trimmed
    ? mockAlerts.filter(
        (a) =>
          a.title[language]?.toLowerCase().includes(trimmed) ||
          a.description[language]?.toLowerCase().includes(trimmed) ||
          a.location.toLowerCase().includes(trimmed)
      )
    : [];

  const matchedCamps = trimmed
    ? mockCamps.filter(
        (c) =>
          c.name[language]?.toLowerCase().includes(trimmed) ||
          c.description[language]?.toLowerCase().includes(trimmed) ||
          c.location.toLowerCase().includes(trimmed)
      )
    : [];

  const matchedTopics = trimmed
    ? mockHealthTopics.filter(
        (top) =>
          top.title[language]?.toLowerCase().includes(trimmed) ||
          top.description[language]?.toLowerCase().includes(trimmed)
      )
    : [];

  const hasResults =
    matchedAlerts.length > 0 || matchedCamps.length > 0 || matchedTopics.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
        {/* Search Input Bar */}
        <div className="p-4 bg-teal-800 text-white flex items-center gap-3">
          <Search className="w-6 h-6 text-amber-300 shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('searchPlaceholder')}
            className="flex-1 bg-teal-900/60 text-white placeholder-teal-200/70 border border-teal-600 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-amber-300 font-medium text-base"
            autoFocus
          />
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-teal-100 hover:bg-teal-700 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Results Container */}
        <div className="p-4 overflow-y-auto space-y-6 flex-1">
          {!trimmed ? (
            <div className="text-center py-8 text-slate-400">
              <p className="font-semibold text-sm">
                Type keywords like <span className="text-teal-700 font-bold">Dengue</span>,{' '}
                <span className="text-teal-700 font-bold">Vaccination</span>, or{' '}
                <span className="text-teal-700 font-bold">Bhayandar</span> to search across all health advisories, camps, and guides.
              </p>
            </div>
          ) : !hasResults ? (
            <div className="text-center py-8 text-slate-500">
              <p className="font-bold text-base">{t('noLibraryFound')}</p>
            </div>
          ) : (
            <>
              {/* Matched Alerts */}
              {matchedAlerts.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-teal-800 flex items-center gap-1.5 mb-2">
                    <AlertCircle className="w-4 h-4 text-red-500" /> {t('navAlerts')} (
                    {matchedAlerts.length})
                  </h3>
                  <div className="space-y-2">
                    {matchedAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        onClick={() => {
                          navigate('/alerts');
                          onClose();
                        }}
                        className="p-3 bg-slate-50 hover:bg-teal-50 rounded-xl border border-slate-200 hover:border-teal-300 cursor-pointer flex items-center justify-between"
                      >
                        <div>
                          <h4 className="font-bold text-sm text-slate-900">
                            {alert.title[language] || alert.title.en}
                          </h4>
                          <span className="text-xs text-slate-500">{alert.location}</span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-teal-600 shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Matched Camps */}
              {matchedCamps.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-teal-800 flex items-center gap-1.5 mb-2">
                    <Calendar className="w-4 h-4 text-teal-600" /> {t('navCamps')} (
                    {matchedCamps.length})
                  </h3>
                  <div className="space-y-2">
                    {matchedCamps.map((camp) => (
                      <div
                        key={camp.id}
                        onClick={() => {
                          navigate('/camps');
                          onClose();
                        }}
                        className="p-3 bg-slate-50 hover:bg-teal-50 rounded-xl border border-slate-200 hover:border-teal-300 cursor-pointer flex items-center justify-between"
                      >
                        <div>
                          <h4 className="font-bold text-sm text-slate-900">
                            {camp.name[language] || camp.name.en}
                          </h4>
                          <span className="text-xs text-slate-500">
                            {camp.date} • {camp.location}
                          </span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-teal-600 shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Matched Library Topics */}
              {matchedTopics.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-teal-800 flex items-center gap-1.5 mb-2">
                    <BookOpen className="w-4 h-4 text-amber-500" /> {t('navLibrary')} (
                    {matchedTopics.length})
                  </h3>
                  <div className="space-y-2">
                    {matchedTopics.map((topic) => (
                      <div
                        key={topic.id}
                        onClick={() => {
                          navigate('/health-library');
                          onClose();
                        }}
                        className="p-3 bg-slate-50 hover:bg-teal-50 rounded-xl border border-slate-200 hover:border-teal-300 cursor-pointer flex items-center justify-between"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{topic.icon}</span>
                          <h4 className="font-bold text-sm text-slate-900">
                            {topic.title[language] || topic.title.en}
                          </h4>
                        </div>
                        <ArrowRight className="w-4 h-4 text-teal-600 shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
