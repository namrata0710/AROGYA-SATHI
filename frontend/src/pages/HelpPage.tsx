import React, { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { mockEmergencyContacts, mockHealthcareServices } from '../data/mockData';
import {
  PhoneCall,
  MapPin,
  ShieldCheck,
  Building2,
  MessageCircle,
  HelpCircle,
} from 'lucide-react';

export const HelpPage: React.FC = () => {
  const { language, t } = useLanguage();
  const [selectedType, setSelectedType] = useState<string>('all');

  const filteredServices = mockHealthcareServices.filter((hs) => {
    if (selectedType === 'all') return true;
    return hs.type === selectedType;
  });

  return (
    <div className="container mx-auto px-4 max-w-6xl space-y-12 py-6">
      {/* Page Header */}
      <div className="space-y-2 border-b border-teal-100 pb-4">
        <h1 className="text-3xl sm:text-4xl font-black text-teal-950 flex items-center gap-3">
          <PhoneCall className="w-8 h-8 text-rose-600 animate-bounce" /> {t('helpHeading')}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 font-medium">
          {t('helpSubheading')}
        </p>
      </div>

      {/* EMERGENCY CONTACT CARDS GRID */}
      <section className="space-y-4">
        <h2 className="text-xl font-black text-teal-950 flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-teal-600" /> {t('emergencyContactsTitle')}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {mockEmergencyContacts.map((contact) => (
            <div
              key={contact.id}
              className="bg-white rounded-3xl p-6 border-2 border-rose-200 shadow-soft hover:shadow-xl transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-4xl">{contact.icon}</span>
                  {contact.badge && (
                    <span className="bg-rose-100 text-rose-800 font-extrabold text-xs px-3 py-1 rounded-full uppercase">
                      {contact.badge[language] || contact.badge.en}
                    </span>
                  )}
                </div>

                <h3 className="font-black text-lg text-slate-900 leading-snug">
                  {contact.title[language] || contact.title.en}
                </h3>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {contact.description[language] || contact.description.en}
                </p>
              </div>

              <div className="pt-4 border-t border-slate-100">
                <a
                  href={`tel:${contact.number.replace(/\D/g, '')}`}
                  className="w-full bg-rose-600 hover:bg-rose-700 text-white font-black text-center py-3 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-md transition-colors text-base"
                >
                  <PhoneCall className="w-5 h-5" /> Call {contact.number}
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHATSAPP INTEGRATION SECTION */}
      <section className="bg-gradient-to-r from-emerald-700 to-teal-800 text-white p-6 sm:p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center md:text-left">
          <span className="bg-amber-400 text-teal-950 font-black text-xs px-3 py-1 rounded-full uppercase tracking-wider">
            Zero-Friction Updates
          </span>
          <h2 className="text-2xl sm:text-3xl font-black">{t('whatsappTitle')}</h2>
          <p className="text-sm text-teal-100 font-medium max-w-xl">{t('whatsappSub')}</p>
        </div>

        <a
          href="https://wa.me/?text=Hello%20Arogy%20Sathi%20Mira-Bhayandar%20Health%20Updates"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-emerald-400 hover:bg-emerald-300 text-teal-950 font-black px-8 py-4 rounded-2xl shadow-lg transition-transform hover:scale-105 flex items-center gap-2 shrink-0 text-base"
        >
          <MessageCircle className="w-6 h-6 fill-current" />
          {t('btnConnectWhatsapp')}
        </a>
      </section>

      {/* HEALTHCARE SERVICES DIRECTORY */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-teal-100 pb-3">
          <div>
            <h2 className="text-2xl font-black text-teal-950 flex items-center gap-2">
              <Building2 className="w-6 h-6 text-teal-600" /> {t('healthcareServicesTitle')}
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Mira-Bhayandar Civil Hospital, PHCs, Generic Pharmacies & Diagnostic Labs
            </p>
          </div>

          {/* Facility Type Chips */}
          <div className="flex flex-wrap gap-1.5 text-xs">
            {[
              { key: 'all', label: t('filterAllServices') },
              { key: 'govt_center', label: t('typeGovtCenter') },
              { key: 'clinic', label: t('typeClinic') },
              { key: 'pharmacy', label: t('typePharmacy') },
            ].map((type) => (
              <button
                key={type.key}
                onClick={() => setSelectedType(type.key)}
                className={`px-3 py-1.5 rounded-xl font-bold transition-colors ${
                  selectedType === type.key
                    ? 'bg-teal-700 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredServices.map((hs) => {
            const servicesList = hs.services[language] || hs.services.en;
            const typeLabelStr = hs.typeLabel[language] || hs.typeLabel.en;

            return (
              <div
                key={hs.id}
                className="bg-white rounded-3xl p-6 border border-slate-200 shadow-soft hover:shadow-lg transition-all space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="bg-teal-100 text-teal-900 font-black text-xs px-2.5 py-0.5 rounded-full uppercase">
                      {typeLabelStr}
                    </span>
                    <span className="text-xs font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded">
                      {t('demoNotice')}
                    </span>
                  </div>

                  <h3 className="text-xl font-extrabold text-slate-900 leading-snug">{hs.name}</h3>

                  <p className="text-xs sm:text-sm text-slate-600 flex items-start gap-1.5 font-medium">
                    <MapPin className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                    <span>{hs.address}</span>
                  </p>

                  {/* Services List */}
                  {servicesList && servicesList.length > 0 && (
                    <div className="space-y-1 pt-2">
                      <span className="text-[11px] font-extrabold text-slate-400 uppercase">
                        Available Services:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {servicesList.map((srv, idx) => (
                          <span
                            key={idx}
                            className="bg-slate-100 text-slate-800 text-xs font-semibold px-2.5 py-1 rounded-lg"
                          >
                            ✓ {srv}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3 text-xs">
                  <span className="font-bold text-slate-600">{hs.contact}</span>

                  <a
                    href={hs.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-teal-600 hover:bg-teal-700 text-white font-extrabold px-4 py-2 rounded-xl transition-colors flex items-center gap-1.5"
                  >
                    <MapPin className="w-3.5 h-3.5" /> {t('getDirections')}
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* GOVERNMENT & PUBLIC HEALTH SUPPORT */}
      <section className="bg-slate-50 p-6 sm:p-8 rounded-3xl border border-slate-200 space-y-4">
        <h2 className="text-xl font-black text-teal-950 flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-teal-600" /> {t('govtSupportTitle')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs sm:text-sm">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-1">
            <h3 className="font-bold text-teal-900">Mahatma Jyotiba Phule Jan Arogya Yojana</h3>
            <p className="text-slate-600">
              Free cash-less hospitalization up to ₹5 Lakhs for eligible ration card holders.
            </p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-1">
            <h3 className="font-bold text-teal-900">Pradhan Mantri Matru Vandana Yojana</h3>
            <p className="text-slate-600">
              Financial incentive of ₹5,000 for first-time pregnant mothers for proper nutrition.
            </p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200 space-y-1">
            <h3 className="font-bold text-teal-900">National Vector Borne Disease Control</h3>
            <p className="text-slate-600">
              Free Dengue, Malaria testing and free anti-malarial medication at all government health posts.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};
