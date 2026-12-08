import React from 'react';
import type { Camp } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { X, Calendar, Clock, MapPin, Phone, Users, FileText, CheckCircle } from 'lucide-react';

interface CampDetailModalProps {
  camp: Camp;
  onClose: () => void;
  onRegister: () => void;
}

export const CampDetailModal: React.FC<CampDetailModalProps> = ({
  camp,
  onClose,
  onRegister,
}) => {
  const { language, t } = useLanguage();

  const nameText = camp.name[language] || camp.name.en;
  const descText = camp.description[language] || camp.description.en;
  const servicesList = camp.services[language] || camp.services.en;
  const whoCanAttendText = camp.whoCanAttend[language] || camp.whoCanAttend.en;
  const docsList = camp.requiredDocs[language] || camp.requiredDocs.en;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 bg-teal-800 text-white flex items-start justify-between">
          <div className="space-y-1">
            <span className="bg-amber-400 text-teal-950 font-bold text-xs px-2.5 py-1 rounded-full uppercase tracking-wider">
              {camp.category}
            </span>
            <h2 className="text-xl sm:text-2xl font-black">{nameText}</h2>
            <p className="text-xs text-teal-200">{camp.organizer}</p>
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
          {/* Key Facts Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs sm:text-sm">
            <div className="flex items-center gap-2 text-slate-700">
              <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
              <span className="font-bold">{camp.date}</span>
            </div>
            <div className="flex items-center gap-2 text-slate-700">
              <Clock className="w-4 h-4 text-teal-600 shrink-0" />
              <span>{camp.time}</span>
            </div>
            <div className="sm:col-span-2 flex items-start gap-2 text-slate-700">
              <MapPin className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span className="font-semibold">{camp.location}</span>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="font-bold text-base text-slate-900">Camp Overview</h3>
            <p className="text-slate-700 text-sm leading-relaxed">{descText}</p>
          </div>

          {/* Offered Services */}
          {servicesList && servicesList.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-bold text-base text-teal-900">Offered Free Services</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {servicesList.map((srv, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 bg-teal-50 p-2.5 rounded-xl border border-teal-100 text-xs font-semibold text-teal-950"
                  >
                    <CheckCircle className="w-4 h-4 text-teal-600 shrink-0" />
                    <span>{srv}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Eligibility & Required Documents */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-4 bg-amber-50/60 rounded-2xl border border-amber-200/80 space-y-1">
              <h4 className="font-bold text-xs text-amber-900 flex items-center gap-1.5 uppercase">
                <Users className="w-4 h-4 text-amber-700" /> {t('whoCanAttendLabel')}
              </h4>
              <p className="text-xs text-amber-950">{whoCanAttendText}</p>
            </div>

            <div className="p-4 bg-teal-50/60 rounded-2xl border border-teal-200/80 space-y-1">
              <h4 className="font-bold text-xs text-teal-900 flex items-center gap-1.5 uppercase">
                <FileText className="w-4 h-4 text-teal-700" /> {t('requiredDocsLabel')}
              </h4>
              <ul className="text-xs text-teal-950 list-disc list-inside space-y-1">
                {docsList.map((doc, idx) => (
                  <li key={idx}>{doc}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Organizer Contact */}
          <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl text-xs text-slate-600">
            <span>{t('contactInfoLabel')}:</span>
            <a
              href={`tel:${camp.contactPhone}`}
              className="font-bold text-teal-800 flex items-center gap-1 hover:underline"
            >
              <Phone className="w-3.5 h-3.5" /> {camp.contactPhone}
            </a>
          </div>
        </div>

        {/* Footer Action */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs font-bold text-teal-700 bg-teal-100 px-3 py-1 rounded-full">
            {camp.availability}
          </span>
          <button
            onClick={() => {
              onClose();
              onRegister();
            }}
            className="bg-teal-600 hover:bg-teal-700 text-white font-extrabold px-6 py-2.5 rounded-xl shadow-md transition-colors text-sm"
          >
            {t('btnRegisterNow')}
          </button>
        </div>
      </div>
    </div>
  );
};
