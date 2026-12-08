import React, { useState } from 'react';
import type { Camp, Language } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { mockCamps } from '../data/mockData';
import { X, CheckCircle2, User, Phone, Award } from 'lucide-react';

interface CampRegistrationModalProps {
  preselectedCamp?: Camp;
  onClose: () => void;
}

export const CampRegistrationModal: React.FC<CampRegistrationModalProps> = ({
  preselectedCamp,
  onClose,
}) => {
  const { language, t } = useLanguage();
  const { addRegistration } = useApp();

  const [selectedCampId, setSelectedCampId] = useState<string>(
    preselectedCamp ? preselectedCamp.id : mockCamps[0]?.id || ''
  );
  const [fullName, setFullName] = useState('');
  const [age, setAge] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [prefLang, setPrefLang] = useState<Language>(language);

  // Errors state
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Success state
  const [successRegId, setSuccessRegId] = useState<string | null>(null);

  const activeCamp = mockCamps.find((c) => c.id === selectedCampId) || preselectedCamp;

  const validate = () => {
    const newErrors: { [key: string]: string } = {};

    if (!fullName.trim()) {
      newErrors.fullName = t('errNameReq');
    }

    const numAge = parseInt(age, 10);
    if (!age || isNaN(numAge) || numAge < 1 || numAge > 120) {
      newErrors.age = t('errAgeValid');
    }

    const cleanMobile = mobileNumber.replace(/\D/g, '');
    if (!cleanMobile || cleanMobile.length !== 10) {
      newErrors.mobileNumber = t('errMobileValid');
    }

    if (!selectedCampId) {
      newErrors.campId = 'Please select a health camp.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate() || !activeCamp) return;

    const campNameStr = activeCamp.name[language] || activeCamp.name.en;

    const newReg = addRegistration({
      campId: activeCamp.id,
      campName: campNameStr,
      fullName: fullName.trim(),
      age: parseInt(age, 10),
      mobileNumber: mobileNumber.trim(),
      preferredLanguage: prefLang,
      location: activeCamp.location,
      campDate: activeCamp.date,
    });

    setSuccessRegId(newReg.registrationId);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 bg-teal-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-300" />
            <h2 className="text-xl font-black">{t('regFormTitle')}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-white/80 hover:bg-white/20 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {successRegId ? (
            /* Success View */
            <div className="text-center py-6 space-y-4">
              <div className="w-16 h-16 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center mx-auto shadow-inner animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-black text-teal-900">{t('regSuccessTitle')}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{t('regSuccessMsg')}</p>

              <div className="bg-teal-50 border-2 border-dashed border-teal-300 p-4 rounded-2xl space-y-2">
                <span className="text-xs text-teal-800 uppercase font-bold tracking-wider">
                  {t('regIdLabel')}
                </span>
                <div className="text-3xl font-black text-teal-900 tracking-widest font-mono">
                  {successRegId}
                </div>
                <div className="text-xs text-slate-600 font-medium border-t border-teal-200/60 pt-2 mt-2">
                  <p>
                    <strong>Name:</strong> {fullName} ({age} yrs)
                  </p>
                  <p>
                    <strong>Camp:</strong> {activeCamp ? activeCamp.name[language] || activeCamp.name.en : ''}
                  </p>
                  <p>
                    <strong>Date:</strong> {activeCamp?.date} | <strong>Location:</strong>{' '}
                    {activeCamp?.location}
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="w-full bg-teal-700 hover:bg-teal-800 text-white font-extrabold py-3 rounded-xl shadow-md transition-colors text-base"
              >
                Close & View My Registrations
              </button>
            </div>
          ) : (
            /* Form View */
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Select Camp */}
              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-teal-900 uppercase">
                  {t('selectCampLabel')} *
                </label>
                <select
                  value={selectedCampId}
                  onChange={(e) => setSelectedCampId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {mockCamps.map((camp) => (
                    <option key={camp.id} value={camp.id}>
                      {camp.name[language] || camp.name.en} ({camp.date})
                    </option>
                  ))}
                </select>
                {errors.campId && <p className="text-xs text-red-500 font-bold">{errors.campId}</p>}
              </div>

              {/* Full Name */}
              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-teal-900 uppercase">
                  {t('fullNameLabel')} *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t('fullNamePlaceholder')}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm font-medium text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                {errors.fullName && <p className="text-xs text-red-500 font-bold">{errors.fullName}</p>}
              </div>

              {/* Age & Mobile Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Age */}
                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-teal-900 uppercase">
                    {t('ageLabel')} *
                  </label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder={t('agePlaceholder')}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
                  />
                  {errors.age && <p className="text-xs text-red-500 font-bold">{errors.age}</p>}
                </div>

                {/* Mobile */}
                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-teal-900 uppercase">
                    {t('mobileLabel')} *
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      placeholder={t('mobilePlaceholder')}
                      maxLength={10}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm font-medium text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  {errors.mobileNumber && (
                    <p className="text-xs text-red-500 font-bold">{errors.mobileNumber}</p>
                  )}
                </div>
              </div>

              {/* Preferred Language */}
              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-teal-900 uppercase">
                  {t('prefLangLabel')}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { code: 'en', label: 'English' },
                    { code: 'mr', label: 'मराठी' },
                    { code: 'hi', label: 'हिन्दी' },
                    { code: 'gu', label: 'ગુજરાતી' },
                  ].map((item) => (
                    <button
                      key={item.code}
                      type="button"
                      onClick={() => setPrefLang(item.code as Language)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition-colors ${
                        prefLang === item.code
                          ? 'bg-teal-700 text-white border-teal-800 shadow-xs'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-black py-3 rounded-xl shadow-md transition-colors text-base"
                >
                  {t('btnSubmitRegistration')}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
