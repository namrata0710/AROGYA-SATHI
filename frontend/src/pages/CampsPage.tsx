import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';
import { useApp } from '../context/AppContext';
import { mockCamps } from '../data/mockData';
import type { CampCategory } from '../types';
import {
  Calendar,
  MapPin,
  Award,
  FileCheck,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const CampsPage: React.FC = () => {
  const { language, t } = useLanguage();
  const { user } = useAuth();
  const { registrations, cancelRegistration } = useApp();
  const navigate = useNavigate();

  const [camps, setCamps] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [categoryFilter, setCategoryFilter] = useState<CampCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'camps' | 'my_registrations'>('camps');

  // Fetch live published camps from central database
  const fetchPublishedCamps = async () => {
    try {
      const res = await fetch('/api/events');
      if (res.ok) {
        const data = await res.json();
        setCamps(data);
      } else {
        // Fallback to mockCamps if API unavailable
        setCamps(mockCamps);
      }
    } catch (err) {
      console.warn('Using local fallback for camps:', err);
      setCamps(mockCamps);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPublishedCamps();
    // Poll every 20 seconds for real-time publishing updates
    const interval = setInterval(fetchPublishedCamps, 20000);
    return () => clearInterval(interval);
  }, []);

  // Filter camps
  const filteredCamps = camps.filter((camp) => {
    // Category filter
    if (categoryFilter !== 'all' && camp.category !== categoryFilter) return false;

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const title = (camp.title || camp.name?.en || '').toLowerCase();
      const desc = (camp.description || camp.description?.en || '').toLowerCase();
      const venue = (camp.venue || camp.location || '').toLowerCase();
      const locality = (camp.locality || '').toLowerCase();
      const services = (camp.services || '').toLowerCase();

      if (
        !title.includes(q) &&
        !desc.includes(q) &&
        !venue.includes(q) &&
        !locality.includes(q) &&
        !services.includes(q)
      ) {
        return false;
      }
    }

    return true;
  });

  const handleCancelClick = (regId: string) => {
    if (window.confirm(t('confirmCancelReg'))) {
      cancelRegistration(regId);
      alert(t('cancelSuccess'));
    }
  };

  const getTitle = (camp: any) => {
    if (camp.name) return camp.name[language] || camp.name.en;
    if (language === 'mr' && camp.title_mr) return camp.title_mr;
    if (language === 'hi' && camp.title_hi) return camp.title_hi;
    if (language === 'gu' && camp.title_gu) return camp.title_gu;
    return camp.title;
  };

  const getDesc = (camp: any) => {
    if (camp.description && typeof camp.description === 'object') {
      return camp.description[language] || camp.description.en;
    }
    if (language === 'mr' && camp.desc_mr) return camp.desc_mr;
    if (language === 'hi' && camp.desc_hi) return camp.desc_hi;
    if (language === 'gu' && camp.desc_gu) return camp.desc_gu;
    return camp.description;
  };

  return (
    <div className="container mx-auto px-4 max-w-6xl space-y-8 py-6">
      {/* Page Header */}
      <div className="space-y-2 border-b border-teal-100 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-teal-950 flex items-center gap-3">
              <Calendar className="w-8 h-8 text-teal-600" /> {t('campsHeading')}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 font-medium">
              {t('campsSubheading')}
            </p>
          </div>

          {/* Tab Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200">
            <button
              onClick={() => setActiveTab('camps')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all ${
                activeTab === 'camps'
                  ? 'bg-teal-700 text-white shadow-xs'
                  : 'text-slate-700 hover:text-teal-900'
              }`}
            >
              Available Camps ({camps.length})
            </button>
            <button
              onClick={() => {
                if (user) {
                  navigate('/user/dashboard');
                } else {
                  setActiveTab('my_registrations');
                }
              }}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center gap-1.5 ${
                activeTab === 'my_registrations'
                  ? 'bg-amber-500 text-teal-950 shadow-xs'
                  : 'text-slate-700 hover:text-amber-800'
              }`}
            >
              <Award className="w-4 h-4" /> {t('registeredCampsTitle')}
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'camps' ? (
        <>
          {/* Search & Filters Toolbar */}
          <div className="bg-white p-4 sm:p-6 rounded-3xl border border-slate-200 shadow-soft space-y-4">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search camps by name, disease, organizer, or venue..."
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
              <span className="text-xs font-extrabold text-slate-500 uppercase mr-2">
                Category:
              </span>
              {[
                { key: 'all', label: t('categoryAll') },
                { key: 'vaccination', label: t('campCategoryVaccination') },
                { key: 'general', label: t('campCategoryGeneral') },
                { key: 'women', label: t('campCategoryWomen') },
                { key: 'senior', label: t('campCategorySenior') },
                { key: 'awareness', label: t('campCategoryAwareness') },
              ].map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => setCategoryFilter(cat.key as any)}
                  className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors ${
                    categoryFilter === cat.key
                      ? 'bg-teal-700 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* Camp Cards */}
          {loading ? (
            <div className="text-center py-16">
              <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-500 mt-2">Loading published health camps...</p>
            </div>
          ) : filteredCamps.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto stroke-[1.5]" />
              <p className="font-extrabold text-lg text-slate-700">{t('noCampsFound')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredCamps.map((camp) => {
                const titleText = getTitle(camp);
                const descText = getDesc(camp);
                const venueStr = camp.venue || camp.location || 'Mira-Bhayandar';
                const organizerStr = camp.organizer_name || camp.ngo_name || camp.organizer || 'Verified Healthcare Partner';

                return (
                  <div
                    key={camp.id}
                    className="bg-white rounded-3xl p-6 border border-slate-200 shadow-soft hover:shadow-lg transition-all space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="bg-amber-100 text-amber-900 font-black text-xs px-2.5 py-0.5 rounded-full uppercase">
                          {camp.category}
                        </span>
                        <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                          <span>Verified</span>
                        </span>
                      </div>

                      <h3 className="text-xl font-extrabold text-slate-900 leading-snug">
                        {titleText}
                      </h3>

                      <div className="space-y-1.5 text-xs sm:text-sm text-slate-600">
                        <p className="flex items-center gap-2 font-bold text-teal-950">
                          <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
                          <span>{camp.date} ({camp.start_time || camp.time || '09:00 AM'})</span>
                        </p>
                        <p className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                          <span>{venueStr}</span>
                        </p>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {descText}
                      </p>

                      {camp.services && (
                        <div className="pt-1 flex flex-wrap gap-1">
                          {(typeof camp.services === 'string' ? camp.services.split(',') : []).slice(0, 3).map((srv: string, i: number) => (
                            <span key={i} className="text-[10px] font-bold bg-teal-50 text-teal-800 px-2 py-0.5 rounded-md border border-teal-200/50">
                              {srv.trim()}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                      <div className="text-xs text-slate-500">
                        By: <span className="font-bold text-slate-800">{organizerStr}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        {user ? (
                          <button
                            onClick={() => navigate('/user/dashboard')}
                            className="bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs transition-colors"
                          >
                            Book Spot
                          </button>
                        ) : (
                          <button
                            onClick={() => navigate('/login')}
                            className="bg-teal-700 hover:bg-teal-800 text-white font-extrabold text-xs sm:text-sm px-4 py-2.5 rounded-xl shadow-xs transition-colors"
                          >
                            Sign In to Book
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      ) : (
        /* MY REGISTRATIONS TAB (Local fallback if unauthenticated) */
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-slate-800">{t('registeredCampsTitle')}</h2>
          {registrations.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
              <FileCheck className="w-12 h-12 text-slate-300 mx-auto stroke-[1.5]" />
              <p className="font-extrabold text-lg text-slate-700">{t('noRegistrations')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {registrations.map((reg) => (
                <div key={reg.registrationId} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-soft space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="font-mono text-xs font-bold bg-teal-100 text-teal-800 px-2 py-0.5 rounded-md">
                      {reg.registrationId}
                    </span>
                    <span className="text-xs font-black uppercase text-emerald-700">{reg.status}</span>
                  </div>
                  <h3 className="font-black text-slate-900">{reg.campName}</h3>
                  <p className="text-xs text-slate-500">{reg.campDate} @ {reg.location}</p>
                  <button
                    onClick={() => handleCancelClick(reg.registrationId)}
                    className="text-xs text-rose-600 font-bold hover:underline"
                  >
                    Cancel Booking
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
