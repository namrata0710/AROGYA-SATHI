import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { Heart, PhoneCall, ShieldAlert, CheckCircle2 } from 'lucide-react';

export const Footer: React.FC = () => {
  const { t } = useLanguage();

  return (
    <footer className="bg-teal-950 text-slate-200 pt-12 pb-8 border-t-4 border-teal-600">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        {/* Brand & Purpose */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500 text-white flex items-center justify-center font-bold">
              <Heart className="w-6 h-6 fill-white stroke-teal-950 stroke-[2]" />
            </div>
            <div>
              <span className="text-2xl font-black text-white font-sans tracking-tight">
                {t('brandName')}
              </span>
              <p className="text-xs text-teal-300 font-medium">Mira-Bhayandar, Maharashtra</p>
            </div>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed max-w-md">
            {t('footerDesc')}
          </p>
          <div className="flex items-center gap-2 text-xs text-amber-300 bg-teal-900/60 p-3 rounded-xl border border-teal-800/80">
            <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0" />
            <span>{t('accessibilityNotice')}</span>
          </div>
        </div>

        {/* Quick Navigation Links */}
        <div>
          <h3 className="text-white font-bold text-base mb-3 border-b border-teal-800 pb-2">
            {t('quickLinks')}
          </h3>
          <ul className="space-y-2 text-sm">
            <li>
              <Link to="/" className="text-slate-300 hover:text-teal-300 transition-colors flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-500" /> {t('navHome')}
              </Link>
            </li>
            <li>
              <Link to="/alerts" className="text-slate-300 hover:text-teal-300 transition-colors flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-500" /> {t('navAlerts')}
              </Link>
            </li>
            <li>
              <Link to="/camps" className="text-slate-300 hover:text-teal-300 transition-colors flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-500" /> {t('navCamps')}
              </Link>
            </li>
            <li>
              <Link to="/health-library" className="text-slate-300 hover:text-teal-300 transition-colors flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-500" /> {t('navLibrary')}
              </Link>
            </li>
            <li>
              <Link to="/help" className="text-slate-300 hover:text-teal-300 transition-colors flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-teal-500" /> {t('navHelp')}
              </Link>
            </li>
          </ul>
        </div>

        {/* Emergency Contacts Quick Card */}
        <div className="bg-teal-900/80 p-4 rounded-2xl border border-teal-800">
          <h3 className="text-white font-bold text-base mb-2 flex items-center gap-2">
            <PhoneCall className="w-4 h-4 text-amber-400" /> {t('quickEmergencyTitle')}
          </h3>
          <p className="text-xs text-slate-300 mb-3">
            Instant medical emergency helplines:
          </p>
          <div className="space-y-2">
            <a
              href="tel:108"
              className="block bg-teal-800 hover:bg-teal-700 text-white font-bold text-center py-2 px-3 rounded-lg text-sm transition-colors border border-teal-700"
            >
              🚑 Ambulance: 108
            </a>
            <a
              href="tel:104"
              className="block bg-teal-800 hover:bg-teal-700 text-white font-bold text-center py-2 px-3 rounded-lg text-sm transition-colors border border-teal-700"
            >
              📞 Health Helpline: 104
            </a>
          </div>
        </div>
      </div>

      {/* Medical Disclaimer Banner */}
      <div className="border-t border-teal-900 pt-6 mt-6 container mx-auto px-4 text-center">
        <p className="text-xs text-amber-200/90 font-medium max-w-3xl mx-auto mb-3 bg-teal-900/40 p-3 rounded-xl border border-amber-500/20">
          ⚠️ {t('importantNote')}: {t('medicalDisclaimerText')}
        </p>
        <p className="text-xs text-slate-400">
          {t('copyright')} | <span className="text-amber-400">{t('demoNotice')}</span>
        </p>
      </div>
    </footer>
  );
};
