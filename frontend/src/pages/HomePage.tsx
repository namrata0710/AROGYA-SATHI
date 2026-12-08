import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { mockAlerts, mockCamps } from '../data/mockData';
import type { Alert, Camp } from '../types';
import {
  AlertCircle,
  Calendar,
  MapPin,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { AlertDetailModal } from '../components/AlertDetailModal';
import { CampDetailModal } from '../components/CampDetailModal';
import { CampRegistrationModal } from '../components/CampRegistrationModal';
import { TTSPlayer } from '../components/TTSPlayer';

export const HomePage: React.FC = () => {
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [selectedCamp, setSelectedCamp] = useState<Camp | null>(null);
  const [registerCamp, setRegisterCamp] = useState<Camp | null>(null);
  const [liveCamps, setLiveCamps] = useState<any[]>([]);

  useEffect(() => {
    async function loadCamps() {
      try {
        const res = await fetch('/api/events');
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) setLiveCamps(data);
        }
      } catch (err) {
        console.warn('Fallback to mock camps on homepage:', err);
      }
    }
    loadCamps();
    const interval = setInterval(loadCamps, 20000);
    return () => clearInterval(interval);
  }, []);

  const quickAccessItems = [
    {
      id: 'alerts',
      icon: '🩺',
      title: t('quickAlertsTitle'),
      desc: t('quickAlertsDesc'),
      path: '/alerts',
      color: 'bg-teal-50 border-teal-200 text-teal-900',
    },
    {
      id: 'vaccine',
      icon: '💉',
      title: t('quickVaccineTitle'),
      desc: t('quickVaccineDesc'),
      path: '/alerts',
      color: 'bg-sky-50 border-sky-200 text-sky-900',
    },
    {
      id: 'camps',
      icon: '🏥',
      title: t('quickCampsTitle'),
      desc: t('quickCampsDesc'),
      path: '/camps',
      color: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    },
    {
      id: 'library',
      icon: '📚',
      title: t('quickLibraryTitle'),
      desc: t('quickLibraryDesc'),
      path: '/health-library',
      color: 'bg-amber-50 border-amber-200 text-amber-900',
    },
    {
      id: 'emergency',
      icon: '🚑',
      title: t('quickEmergencyTitle'),
      desc: t('quickEmergencyDesc'),
      path: '/help',
      color: 'bg-rose-50 border-rose-200 text-rose-900',
    },
  ];

  return (
    <div className="space-y-12 pb-12">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-teal-800 via-teal-900 to-slate-900 text-white pt-12 pb-16 px-4 rounded-3xl shadow-xl mx-4 sm:mx-8">
        <div className="container mx-auto max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 bg-teal-700/80 border border-teal-500/50 px-3.5 py-1.5 rounded-full text-xs font-bold text-amber-300 shadow-xs">
              <MapPin className="w-4 h-4 text-amber-300" />
              <span>{t('miraBhayandarBadge')}</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              {t('heroHeading')}
            </h1>

            <p className="text-base sm:text-xl text-teal-100/90 leading-relaxed font-medium max-w-2xl">
              {t('heroSubheading')}
            </p>

            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
              <button
                onClick={() => navigate('/alerts')}
                className="bg-amber-400 hover:bg-amber-500 text-teal-950 font-black px-6 py-3.5 rounded-2xl shadow-lg hover:shadow-xl transition-all text-base flex items-center gap-2"
              >
                <AlertCircle className="w-5 h-5 text-teal-950" />
                {t('btnViewAlerts')}
              </button>
              <button
                onClick={() => navigate('/camps')}
                className="bg-white/10 hover:bg-white/20 text-white font-extrabold px-6 py-3.5 rounded-2xl border border-white/30 backdrop-blur-xs transition-all text-base flex items-center gap-2"
              >
                <Calendar className="w-5 h-5 text-teal-200" />
                {t('btnFindCamps')}
              </button>
            </div>
          </div>

          {/* Hero Healthcare Vector Graphic */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-md bg-white/10 backdrop-blur-md p-6 rounded-3xl border border-white/20 shadow-2xl text-center space-y-4">
              <div className="w-20 h-20 bg-amber-400 text-teal-950 rounded-full flex items-center justify-center mx-auto text-4xl shadow-md animate-pulse">
                🩺
              </div>
              <div className="space-y-1">
                <h3 className="text-xl font-black text-white">Community Care Hub</h3>
                <p className="text-xs text-teal-200">
                  Multilingual Voice & High Contrast Platform for Mira-Bhayandar Residents
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs font-bold pt-2">
                <div className="bg-teal-950/60 p-2.5 rounded-xl border border-teal-700/50 text-teal-100 flex items-center justify-center gap-1.5">
                  <span>🗣️ Voice Narrated</span>
                </div>
                <div className="bg-teal-950/60 p-2.5 rounded-xl border border-teal-700/50 text-teal-100 flex items-center justify-center gap-1.5">
                  <span>👵 Senior Mode</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK ACCESS SECTION */}
      <section className="container mx-auto px-4 max-w-6xl space-y-6">
        <div className="flex items-center justify-between border-b border-teal-100 pb-3">
          <h2 className="text-2xl font-black text-teal-950 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-teal-600" /> {t('quickAccessTitle')}
          </h2>
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            Click to open service
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {quickAccessItems.map((item) => (
            <div
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`p-5 rounded-2xl border ${item.color} shadow-xs hover:shadow-md hover:-translate-y-1 transition-all cursor-pointer flex flex-col justify-between group`}
            >
              <div className="space-y-3">
                <span className="text-4xl block group-hover:scale-110 transition-transform">
                  {item.icon}
                </span>
                <h3 className="font-extrabold text-base leading-snug">{item.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
              <div className="pt-4 flex items-center justify-between text-xs font-bold text-teal-800">
                <span>Access Now</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* LATEST HEALTH UPDATES */}
      <section className="container mx-auto px-4 max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-100 pb-3">
          <div>
            <h2 className="text-2xl font-black text-teal-950 flex items-center gap-2">
              <AlertCircle className="w-6 h-6 text-rose-600" /> {t('latestUpdates')}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Mira-Bhayandar ward advisories & seasonal warnings
            </p>
          </div>
          <button
            onClick={() => navigate('/alerts')}
            className="text-teal-700 hover:text-teal-900 font-bold text-sm flex items-center gap-1 hover:underline"
          >
            View All Advisories ({mockAlerts.length}) <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {mockAlerts.slice(0, 4).map((alert) => {
            const titleText = alert.title[language] || alert.title.en;
            const descText = alert.description[language] || alert.description.en;
            const fullTextToSpeak = `${titleText}. Location: ${alert.location}. ${descText}`;

            return (
              <div
                key={alert.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-soft hover:shadow-lg transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="bg-teal-100 text-teal-800 text-xs font-black px-2.5 py-0.5 rounded-full uppercase">
                      {alert.category}
                    </span>
                    <span className="text-xs text-slate-400 font-semibold">{alert.date}</span>
                  </div>

                  <h3 className="text-lg font-extrabold text-slate-900 leading-snug">
                    {titleText}
                  </h3>

                  <div className="flex items-center gap-1.5 text-xs text-teal-800 font-bold bg-teal-50 px-2.5 py-1 rounded-lg w-fit">
                    <MapPin className="w-3.5 h-3.5 text-teal-600" />
                    <span>{alert.location}</span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                    {descText}
                  </p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                  <TTSPlayer textToSpeak={fullTextToSpeak} title={titleText} inline />

                  <button
                    onClick={() => setSelectedAlert(alert)}
                    className="bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs px-4 py-2 rounded-xl transition-colors shadow-xs"
                  >
                    {t('btnReadMore')}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* TODAY NEAR YOU (UPCOMING CAMPS) */}
      <section className="bg-teal-50/70 border-y border-teal-100 py-12">
        <div className="container mx-auto px-4 max-w-6xl space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-black text-teal-950 flex items-center gap-2">
                <Calendar className="w-6 h-6 text-teal-600" /> {t('todayNearYou')}
              </h2>
              <p className="text-xs text-slate-600 font-medium">
                Free health check-ups and medical camps in Mira-Bhayandar
              </p>
            </div>
            <button
              onClick={() => navigate('/camps')}
              className="bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs transition-colors"
            >
              {t('viewAllCamps')}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(liveCamps.length > 0 ? liveCamps.slice(0, 3) : mockCamps.slice(0, 3)).map((camp) => {
              const campTitle = camp.name
                ? camp.name[language] || camp.name.en
                : language === 'mr' && camp.title_mr
                ? camp.title_mr
                : language === 'hi' && camp.title_hi
                ? camp.title_hi
                : language === 'gu' && camp.title_gu
                ? camp.title_gu
                : camp.title;

              const campLocation = camp.venue || camp.location || 'Mira-Bhayandar';
              const campTiming = camp.start_time ? `${camp.start_time} - ${camp.end_time}` : camp.time || '09:00 AM';

              return (
                <div
                  key={camp.id}
                  className="bg-white rounded-3xl p-5 border border-teal-100 shadow-soft hover:shadow-md transition-all space-y-4 flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="bg-amber-100 text-amber-900 font-black text-[11px] px-2.5 py-0.5 rounded-full uppercase">
                        {camp.category}
                      </span>
                      <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2 py-0.5 rounded-md">
                        {camp.availability || 'Verified Open'}
                      </span>
                    </div>

                    <h3 className="font-extrabold text-base text-slate-900 leading-snug">
                      {campTitle}
                    </h3>

                    <div className="space-y-1.5 text-xs text-slate-600">
                      <p className="flex items-center gap-1.5 font-bold text-teal-900">
                        <Calendar className="w-3.5 h-3.5 text-teal-600" /> {camp.date} ({campTiming})
                      </p>
                      <p className="flex items-start gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0 mt-0.5" />{' '}
                        {campLocation}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      onClick={() => navigate('/camps')}
                      className="text-teal-700 hover:text-teal-900 font-bold text-xs hover:underline"
                    >
                      {t('btnViewDetails')}
                    </button>
                    <button
                      onClick={() => navigate('/camps')}
                      className="bg-teal-600 hover:bg-teal-700 text-white font-extrabold text-xs px-3.5 py-2 rounded-xl transition-colors shadow-xs"
                    >
                      {t('btnRegisterNow')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY AROGY SATHI? */}
      <section className="container mx-auto px-4 max-w-6xl space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-3xl font-black text-teal-950">{t('whyArogySathi')}</h2>
          <p className="text-sm text-slate-600 font-medium">
            Designed specifically to eliminate language and literacy barriers in Mira-Bhayandar.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2 text-center">
            <span className="text-3xl block">📍</span>
            <h3 className="font-black text-sm text-teal-950">{t('whyLocalTitle')}</h3>
            <p className="text-xs text-slate-600">{t('whyLocalDesc')}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2 text-center">
            <span className="text-3xl block">🌐</span>
            <h3 className="font-black text-sm text-teal-950">{t('whyLangTitle')}</h3>
            <p className="text-xs text-slate-600">{t('whyLangDesc')}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2 text-center">
            <span className="text-3xl block">📖</span>
            <h3 className="font-black text-sm text-teal-950">{t('whySimpleTitle')}</h3>
            <p className="text-xs text-slate-600">{t('whySimpleDesc')}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2 text-center">
            <span className="text-3xl block">🔊</span>
            <h3 className="font-black text-sm text-teal-950">{t('whyAudioTitle')}</h3>
            <p className="text-xs text-slate-600">{t('whyAudioDesc')}</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-2 text-center">
            <span className="text-3xl block">👵</span>
            <h3 className="font-black text-sm text-teal-950">{t('whySeniorTitle')}</h3>
            <p className="text-xs text-slate-600">{t('whySeniorDesc')}</p>
          </div>
        </div>
      </section>

      {/* MODALS */}
      {selectedAlert && (
        <AlertDetailModal alert={selectedAlert} onClose={() => setSelectedAlert(null)} />
      )}
      {selectedCamp && (
        <CampDetailModal
          camp={selectedCamp}
          onClose={() => setSelectedCamp(null)}
          onRegister={() => setRegisterCamp(selectedCamp)}
        />
      )}
      {registerCamp && (
        <CampRegistrationModal
          preselectedCamp={registerCamp}
          onClose={() => setRegisterCamp(null)}
        />
      )}
    </div>
  );
};
