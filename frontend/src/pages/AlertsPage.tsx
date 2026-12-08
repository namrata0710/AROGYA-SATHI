import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { mockAlerts } from '../data/mockData';
import type { Alert, AlertCategory, AlertSeverity } from '../types';
import {
  Search,
  Heart,
  AlertCircle,
  MapPin,
  Clock,
} from 'lucide-react';
import { AlertDetailModal } from '../components/AlertDetailModal';
import { TTSPlayer } from '../components/TTSPlayer';

export const AlertsPage: React.FC = () => {
  const { language, t } = useLanguage();
  const { savedAlertIds, toggleSaveAlert, isAlertSaved } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<AlertCategory | 'all'>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<AlertSeverity | 'all'>('all');
  const [activeTab, setActiveTab] = useState<'all' | 'saved'>('all');

  const [modalAlert, setModalAlert] = useState<Alert | null>(null);

  // Filter Logic
  const filteredAlerts = mockAlerts.filter((alert) => {
    // Tab filter
    if (activeTab === 'saved' && !savedAlertIds.includes(alert.id)) {
      return false;
    }

    // Category filter
    if (selectedCategory !== 'all' && alert.category !== selectedCategory) {
      return false;
    }

    // Severity filter
    if (selectedSeverity !== 'all' && alert.severity !== selectedSeverity) {
      return false;
    }

    // Search query
    const q = searchQuery.toLowerCase().trim();
    if (q) {
      const title = (alert.title[language] || alert.title.en).toLowerCase();
      const desc = (alert.description[language] || alert.description.en).toLowerCase();
      const loc = alert.location.toLowerCase();
      return title.includes(q) || desc.includes(q) || loc.includes(q);
    }

    return true;
  });

  return (
    <div className="container mx-auto px-4 max-w-6xl space-y-8 py-6">
      {/* Page Header */}
      <div className="space-y-2 border-b border-teal-100 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-teal-950 flex items-center gap-3">
              <AlertCircle className="w-8 h-8 text-rose-600" /> {t('alertsHeading')}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 font-medium">
              {t('alertsSubheading')}
            </p>
          </div>

          {/* All / Saved Tabs */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all ${
                activeTab === 'all'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-700 hover:text-teal-900'
              }`}
            >
              All Alerts ({mockAlerts.length})
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center gap-1.5 ${
                activeTab === 'saved'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'text-slate-700 hover:text-rose-700'
              }`}
            >
              <Heart className="w-4 h-4 fill-current" /> Saved ({savedAlertIds.length})
            </button>
          </div>
        </div>
      </div>

      {/* Search & Filters Toolbar */}
      <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-soft space-y-4">
        {/* Search Bar */}
        <div className="relative">
          <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('searchAlertsPlaceholder')}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-11 pr-4 py-3 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500 transition-all"
          />
        </div>

        {/* Category & Severity Filter Chips */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
          {/* Category Filter */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-extrabold text-slate-500 uppercase mr-1">Category:</span>
            {[
              { key: 'all', label: t('categoryAll') },
              { key: 'disease', label: t('categoryDisease') },
              { key: 'vaccination', label: t('categoryVaccination') },
              { key: 'monsoon', label: t('categoryMonsoon') },
              { key: 'public_health', label: t('categoryPublicHealth') },
            ].map((cat) => (
              <button
                key={cat.key}
                onClick={() => setSelectedCategory(cat.key as any)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
                  selectedCategory === cat.key
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Severity Filter */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-extrabold text-slate-500 uppercase mr-1">Severity:</span>
            {[
              { key: 'all', label: t('severityAll') },
              { key: 'normal', label: t('severityNormal') },
              { key: 'important', label: t('severityImportant') },
              { key: 'urgent', label: t('severityUrgent') },
            ].map((sev) => (
              <button
                key={sev.key}
                onClick={() => setSelectedSeverity(sev.key as any)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
                  selectedSeverity === sev.key
                    ? 'bg-amber-500 text-teal-950 shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {sev.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Alert Cards List */}
      {filteredAlerts.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
          <AlertCircle className="w-12 h-12 text-slate-300 mx-auto stroke-[1.5]" />
          <p className="font-extrabold text-lg text-slate-700">
            {activeTab === 'saved' ? t('savedAlertsEmpty') : t('noAlertsFound')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredAlerts.map((alert) => {
            const isSaved = isAlertSaved(alert.id);
            const titleText = alert.title[language] || alert.title.en;
            const descText = alert.description[language] || alert.description.en;
            const fullTextToSpeak = `${titleText}. Location: ${alert.location}. ${descText}`;

            return (
              <div
                key={alert.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-soft hover:shadow-lg transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Badges & Save Action */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="bg-teal-100 text-teal-900 font-black text-xs px-2.5 py-0.5 rounded-full uppercase">
                        {alert.category}
                      </span>
                      <span
                        className={`font-black text-xs px-2.5 py-0.5 rounded-full uppercase ${
                          alert.severity === 'urgent'
                            ? 'bg-red-100 text-red-800'
                            : alert.severity === 'important'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {alert.severity}
                      </span>
                    </div>

                    <button
                      onClick={() => toggleSaveAlert(alert.id)}
                      className={`p-2 rounded-xl transition-colors ${
                        isSaved
                          ? 'bg-rose-50 text-rose-600'
                          : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                      }`}
                      title={isSaved ? t('savedAlert') : t('saveAlert')}
                    >
                      <Heart className={`w-5 h-5 ${isSaved ? 'fill-rose-600' : ''}`} />
                    </button>
                  </div>

                  <h3 className="text-xl font-extrabold text-slate-900 leading-snug">
                    {titleText}
                  </h3>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 font-semibold">
                    <span className="flex items-center gap-1 text-teal-800 font-bold bg-teal-50 px-2.5 py-1 rounded-lg">
                      <MapPin className="w-3.5 h-3.5 text-teal-600" /> {alert.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" /> {alert.date}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-3">
                    {descText}
                  </p>
                </div>

                {/* Footer Controls */}
                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <TTSPlayer textToSpeak={fullTextToSpeak} title={titleText} inline />

                  <button
                    onClick={() => setModalAlert(alert)}
                    className="bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-colors shadow-xs"
                  >
                    {t('btnReadMore')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Alert Detail Modal */}
      {modalAlert && (
        <AlertDetailModal alert={modalAlert} onClose={() => setModalAlert(null)} />
      )}
    </div>
  );
};
