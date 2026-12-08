import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  Calendar,
  Search,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle2,
  QrCode,
  Bell,
  User,
  RefreshCw,
  AlertCircle,
  Tag,
} from 'lucide-react';
import { QRCodeModal } from '../components/QRCodeModal';
import { Link, useNavigate } from 'react-router-dom';

export const UserDashboardPage: React.FC = () => {
  const { user, token, logout } = useAuth();
  const { t, language } = useLanguage();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'camps' | 'registrations' | 'notifications' | 'profile'>('camps');

  // Camps state
  const [camps, setCamps] = useState<any[]>([]);
  const [loadingCamps, setLoadingCamps] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [selectedService, setSelectedService] = useState<string>('all');

  // Registrations state
  const [myRegistrations, setMyRegistrations] = useState<any[]>([]);
  const [loadingRegs, setLoadingRegs] = useState(false);
  const [activeQR, setActiveQR] = useState<{ code: string; title: string; qrUrl: string } | null>(null);

  // Notifications state
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);

  // Booking modal state
  const [bookingCamp, setBookingCamp] = useState<any | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<any | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // Action status message
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Fetch published camps from central DB with automatic synchronization
  const fetchCamps = async () => {
    try {
      setLoadingCamps(true);
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.append('search', searchQuery.trim());
      if (selectedCategory !== 'all') params.append('category', selectedCategory);
      if (selectedCity !== 'all') params.append('city', selectedCity);
      if (selectedService !== 'all') params.append('service', selectedService);

      const res = await fetch(`/api/events?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setCamps(data);
      }
    } catch (err) {
      console.error('Failed to load camps:', err);
    } finally {
      setLoadingCamps(false);
    }
  };

  // Fetch my registrations from central DB
  const fetchMyRegistrations = async () => {
    if (!token) return;
    try {
      setLoadingRegs(true);
      const res = await fetch('/api/registrations/my', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setMyRegistrations(data);
      }
    } catch (err) {
      console.error('Failed to fetch registrations:', err);
    } finally {
      setLoadingRegs(false);
    }
  };

  // Fetch notifications
  const fetchNotifications = async () => {
    if (!token) return;
    try {
      setLoadingNotifs(true);
      const res = await fetch('/api/notifications', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoadingNotifs(false);
    }
  };

  // Initial load and periodic polling sync
  useEffect(() => {
    fetchCamps();
    if (token) {
      fetchMyRegistrations();
      fetchNotifications();
    }

    // Auto-sync polling every 20s so new camps or status updates propagate automatically
    const interval = setInterval(() => {
      fetchCamps();
      if (token) {
        fetchMyRegistrations();
        fetchNotifications();
      }
    }, 20000);

    return () => clearInterval(interval);
  }, [token, selectedCategory, selectedCity, selectedService]);

  // Handle Search trigger
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchCamps();
  };

  // Book spot handler
  const handleConfirmBooking = async (camp: any) => {
    if (!token) {
      navigate('/login');
      return;
    }
    // Prevent duplicate registration
    const alreadyRegistered = myRegistrations.some((reg) => reg.event_id === camp.id);
    if (alreadyRegistered) {
      setBookingError('You have already registered for this camp.');
      return;
    }
    setIsBooking(true);
    setBookingError(null);

    try {
      const res = await fetch('/api/registrations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ eventId: camp.id }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to book camp place.');

      setBookingSuccess(data);
      fetchMyRegistrations();
      fetchCamps();
    } catch (err: any) {
      setBookingError(err.message || 'Registration could not be completed.');
    } finally {
      setIsBooking(false);
    }
  };

  // Cancel booking handler
  const handleCancelBooking = async (regCode: string) => {
    if (!window.confirm('Are you sure you want to cancel this healthcare camp registration?')) return;
    try {
      const res = await fetch('/api/registrations/cancel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ registrationCode: regCode }),
      });
      const data = await res.json();
      if (res.ok) {
        setStatusMessage('Registration cancelled successfully.');
        fetchMyRegistrations();
        fetchCamps();
        setTimeout(() => setStatusMessage(null), 4000);
      } else {
        alert(data.error || 'Failed to cancel.');
      }
    } catch (err) {
      alert('Network error while cancelling registration.');
    }
  };

  // Helper to get translated camp title
  const getCampTitle = (camp: any) => {
    if (language === 'mr' && camp.title_mr) return camp.title_mr;
    if (language === 'hi' && camp.title_hi) return camp.title_hi;
    if (language === 'gu' && camp.title_gu) return camp.title_gu;
    return camp.title;
  };

  const getCampDesc = (camp: any) => {
    if (language === 'mr' && camp.desc_mr) return camp.desc_mr;
    if (language === 'hi' && camp.desc_hi) return camp.desc_hi;
    if (language === 'gu' && camp.desc_gu) return camp.desc_gu;
    return camp.description;
  };

  const healthServiceOptions = [
    'All Health Services',
    'General Health Checkup',
    'Vision Test',
    'Blood Sugar',
    'Blood Pressure',
    'ECG',
    'Child Immunization',
    'Pap Smear',
    'Dental',
  ];

  return (
    <div className="container mx-auto px-4 max-w-6xl py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-teal-800 to-teal-950 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-teal-700/60 text-teal-200 text-xs font-bold px-2.5 py-0.5 rounded-full border border-teal-500/30">
              Citizen Portal
            </span>
            <span className="text-xs text-teal-300 font-medium">📍 {user?.locality || 'Mira Road'}, {user?.city || 'Mira-Bhayandar'}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Welcome, {user?.name || 'Citizen'}!
          </h1>
          <p className="text-xs sm:text-sm text-teal-100/90 font-medium max-w-xl">
            {t('userDashboardSub')}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              fetchCamps();
              fetchMyRegistrations();
              fetchNotifications();
            }}
            title="Refresh latest data"
            className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl text-white transition-colors flex items-center gap-1.5 text-xs font-bold"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">Sync</span>
          </button>
          <Link
            to="/profile"
            className="px-4 py-2 bg-white text-teal-900 rounded-xl text-xs font-extrabold shadow-sm hover:bg-teal-50 transition-colors"
          >
            Settings
          </Link>
        </div>
      </div>

      {statusMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="bg-slate-100 p-1.5 rounded-2xl flex flex-wrap text-xs font-bold text-slate-600 gap-1">
        <button
          onClick={() => setActiveTab('camps')}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'camps' ? 'bg-white text-teal-950 shadow-sm' : 'hover:text-slate-900'
          }`}
        >
          <Calendar className="w-4 h-4 text-teal-600" />
          <span>{t('tabBrowseCamps')} ({camps.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('registrations');
            fetchMyRegistrations();
          }}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'registrations' ? 'bg-white text-teal-950 shadow-sm' : 'hover:text-slate-900'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-teal-600" />
          <span>{t('tabMyBookings')} ({myRegistrations.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('notifications');
            fetchNotifications();
          }}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'notifications' ? 'bg-white text-teal-950 shadow-sm' : 'hover:text-slate-900'
          }`}
        >
          <Bell className="w-4 h-4 text-teal-600" />
          <span>{t('tabNotifications')} ({notifications.filter((n) => !n.read).length})</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'profile' ? 'bg-white text-teal-950 shadow-sm' : 'hover:text-slate-900'
          }`}
        >
          <User className="w-4 h-4 text-teal-600" />
          <span>{t('tabProfile')}</span>
        </button>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* TAB 1: BROWSE CAMPS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'camps' && (
        <div className="space-y-6">
          {/* Filters Bar */}
          <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('searchCampsPlaceholder')}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-10 pr-3 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <button
                type="submit"
                className="bg-teal-700 hover:bg-teal-800 text-white px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-sm"
              >
                Search
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Category
                </label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="all">All Categories</option>
                  <option value="general">General Health Checkup</option>
                  <option value="senior">Senior Citizens</option>
                  <option value="women">Women's Health</option>
                  <option value="vaccination">Vaccination</option>
                  <option value="awareness">Health Awareness</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  City / Locality
                </label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="all">All Locations</option>
                  <option value="Mira-Bhayandar">Mira-Bhayandar</option>
                  <option value="Mira Road">Mira Road</option>
                  <option value="Bhayandar West">Bhayandar West</option>
                  <option value="Bhayandar East">Bhayandar East</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold uppercase text-slate-600 mb-1">
                  Specialty Service
                </label>
                <select
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {healthServiceOptions.map((opt) => (
                    <option key={opt} value={opt === 'All Health Services' ? 'all' : opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Camps Grid */}
          {loadingCamps ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-500">Loading verified healthcare camps...</p>
            </div>
          ) : camps.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-lg font-bold text-slate-800">No Camps Match Your Filters</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try resetting your filters or search terms to see all available healthcare camps.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                  setSelectedCity('all');
                  setSelectedService('all');
                }}
                className="mt-2 px-4 py-2 bg-teal-50 text-teal-800 rounded-xl text-xs font-bold hover:bg-teal-100"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {camps.map((camp) => {
                const isFull = camp.registered_count >= camp.capacity;
                const isRegistered = myRegistrations.some(
                  (r) => r.event_id === camp.id && r.status !== 'CANCELLED'
                );

                return (
                  <div
                    key={camp.id}
                    className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
                  >
                    {camp.banner_url && (
                      <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                        <img
                          src={camp.banner_url}
                          alt={camp.title}
                          className="w-full h-full object-cover"
                          onError={(e: any) => {
                            e.target.src =
                              'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=80';
                          }}
                        />
                        <div className="absolute top-3 left-3 bg-teal-900/80 backdrop-blur-md text-white font-extrabold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full">
                          {camp.category}
                        </div>
                        {camp.organizer_type && (
                          <div className="absolute top-3 right-3 bg-white/95 backdrop-blur-md text-teal-900 font-extrabold text-[10px] px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1 border border-teal-200">
                            <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                            <span>{camp.organizer_type} Verified</span>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="p-6 space-y-4 flex-1">
                      <div>
                        <h3 className="text-lg font-black text-slate-900 leading-snug">
                          {getCampTitle(camp)}
                        </h3>
                        <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                          {getCampDesc(camp)}
                        </p>
                      </div>

                      <div className="space-y-2 text-xs text-slate-600 font-semibold border-t border-slate-100 pt-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-teal-600 shrink-0" />
                          <span>
                            {new Date(camp.date).toLocaleDateString(undefined, {
                              weekday: 'short',
                              year: 'numeric',
                              month: 'short',
                              day: 'numeric',
                            })}
                          </span>
                          <span className="text-slate-300">•</span>
                          <Clock className="w-4 h-4 text-teal-600 shrink-0" />
                          <span>{camp.start_time} - {camp.end_time}</span>
                        </div>

                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                          <span className="line-clamp-1">{camp.venue}, {camp.locality}</span>
                        </div>

                        {camp.services && (
                          <div className="flex items-start gap-2 pt-1">
                            <Tag className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                            <div className="flex flex-wrap gap-1">
                              {camp.services.split(',').slice(0, 3).map((srv: string, idx: number) => (
                                <span
                                  key={idx}
                                  className="text-[10px] font-bold bg-teal-50 text-teal-800 px-2 py-0.5 rounded-md border border-teal-200/60"
                                >
                                  {srv.trim()}
                                </span>
                              ))}
                              {camp.services.split(',').length > 3 && (
                                <span className="text-[10px] font-bold text-slate-400">
                                  +{camp.services.split(',').length - 3} more
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Organizer and Capacity Progress */}
                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                        <div className="text-[11px] text-slate-500">
                          Organizer: <span className="font-bold text-slate-800">{camp.organizer_name || camp.ngo_name || 'Community Health Partner'}</span>
                        </div>
                        <div className="text-[11px] font-extrabold text-slate-700">
                          {camp.registered_count} / {camp.capacity} Booked
                        </div>
                      </div>
                    </div>

                    <div className="p-6 pt-0">
                      {isRegistered ? (
                        <div className="w-full bg-emerald-50 border border-emerald-300 text-emerald-900 font-bold py-2.5 rounded-xl text-center text-xs flex items-center justify-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          <span>You are already booked for this camp</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => setBookingCamp(camp)}
                          className={`w-full py-3 rounded-xl font-black text-xs sm:text-sm shadow-sm transition-all active:scale-98 ${
                            isFull
                              ? 'bg-amber-600 hover:bg-amber-700 text-white'
                              : 'bg-teal-700 hover:bg-teal-800 text-white'
                          }`}
                        >
                          {isFull ? 'Join Priority Waitlist' : 'Book Free Place'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 2: MY REGISTRATIONS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'registrations' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-900">My Registered Health Camps</h2>
            <button
              onClick={fetchMyRegistrations}
              className="text-xs font-bold text-teal-700 hover:underline flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Bookings
            </button>
          </div>

          {loadingRegs ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-500">Loading your registrations...</p>
            </div>
          ) : myRegistrations.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-4">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-lg font-bold text-slate-800">No Active Registrations</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                You haven't booked any healthcare camps yet. Explore available upcoming camps and register for free!
              </p>
              <button
                onClick={() => setActiveTab('camps')}
                className="px-6 py-2.5 bg-teal-700 text-white rounded-xl text-xs font-bold hover:bg-teal-800 shadow-sm"
              >
                Browse Available Camps
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {myRegistrations.map((reg) => (
                <div
                  key={reg.id}
                  className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                          reg.status === 'CONFIRMED'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : reg.status === 'WAITLISTED'
                            ? 'bg-amber-100 text-amber-800 border-amber-300'
                            : 'bg-rose-100 text-rose-800 border-rose-300'
                        }`}
                      >
                        {reg.status}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-500">
                        Code: <span className="text-slate-900">{reg.registration_code}</span>
                      </span>
                    </div>

                    <h3 className="text-lg font-black text-slate-900">{reg.event_title}</h3>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 font-semibold">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-teal-600" />
                        <span>{reg.event_date}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-teal-600" />
                        <span>{reg.start_time} - {reg.end_time}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-rose-500" />
                        <span>{reg.venue}, {reg.locality}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() =>
                        setActiveQR({
                          code: reg.registration_code,
                          title: reg.event_title,
                          qrUrl: reg.qrDataUrl,
                        })
                      }
                      className="px-4 py-2.5 bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-200 rounded-xl font-bold text-xs flex items-center gap-1.5 transition-colors"
                    >
                      <QrCode className="w-4 h-4" />
                      <span>View Pass</span>
                    </button>

                    {reg.status !== 'CANCELLED' && (
                      <button
                        onClick={() => handleCancelBooking(reg.registration_code)}
                        className="px-4 py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl font-bold text-xs transition-colors"
                      >
                        Cancel Spot
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 3: NOTIFICATIONS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'notifications' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-900">Health Updates & Reminders</h2>
            <button
              onClick={async () => {
                await fetch('/api/notifications/read-all', {
                  method: 'PUT',
                  headers: { Authorization: `Bearer ${token}` },
                });
                fetchNotifications();
              }}
              className="text-xs font-bold text-teal-700 hover:underline"
            >
              Mark all as read
            </button>
          </div>

          {loadingNotifs ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-10 h-10 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
              <Bell className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-lg font-bold text-slate-800">No New Notifications</h3>
              <p className="text-xs text-slate-500">
                You will receive notifications here about camp confirmations, schedule changes, and local health alerts.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-5 rounded-2xl border transition-all flex items-start gap-4 ${
                    n.read ? 'bg-white border-slate-200 text-slate-700' : 'bg-teal-50/50 border-teal-200 text-slate-900'
                  }`}
                >
                  <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center shrink-0">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-black text-sm text-slate-900">{n.title}</h4>
                      <span className="text-[10px] font-semibold text-slate-400">
                        {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{n.message}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 4: PROFILE SETTINGS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'profile' && (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6 max-w-xl mx-auto">
          <div className="text-center space-y-1">
            <h2 className="text-xl font-black text-slate-900">Citizen Profile Information</h2>
            <p className="text-xs text-slate-500">Review your registered details and preferences</p>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            <div className="py-3 flex justify-between">
              <span className="font-extrabold text-slate-500 uppercase">Full Name</span>
              <span className="font-bold text-slate-900">{user?.name}</span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="font-extrabold text-slate-500 uppercase">Email</span>
              <span className="font-bold text-slate-900">{user?.email}</span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="font-extrabold text-slate-500 uppercase">Mobile</span>
              <span className="font-bold text-slate-900">{user?.mobile || 'Not provided'}</span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="font-extrabold text-slate-500 uppercase">Location</span>
              <span className="font-bold text-slate-900">{user?.locality}, {user?.city}</span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="font-extrabold text-slate-500 uppercase">State</span>
              <span className="font-bold text-slate-900">{user?.state || 'Maharashtra'}</span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="font-extrabold text-slate-500 uppercase">Language</span>
              <span className="font-bold uppercase text-teal-800">{language}</span>
            </div>
          </div>

          <div className="pt-2 flex gap-3">
            <Link
              to="/profile"
              className="flex-1 text-center py-2.5 bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs rounded-xl shadow-sm"
            >
              Edit Profile Details
            </Link>
            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="px-4 py-2.5 bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 rounded-xl font-bold text-xs"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* BOOKING MODAL */}
      {/* ------------------------------------------------------------- */}
      {bookingCamp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200">
            {bookingSuccess ? (
              <div className="text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-xl font-black text-slate-900">
                    {bookingSuccess.status === 'CONFIRMED' ? 'Place Reserved Successfully!' : 'Added to Priority Waitlist'}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {bookingSuccess.message}
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2 text-left">
                  <p className="font-extrabold text-slate-500 uppercase text-[10px]">Your Registration Code:</p>
                  <p className="text-lg font-mono font-black text-teal-900 text-center tracking-wider bg-white p-2 rounded-xl border border-teal-200">
                    {bookingSuccess.registrationCode}
                  </p>
                  <div className="pt-2 text-[11px] text-slate-600 space-y-1">
                    <p><strong>Camp:</strong> {bookingSuccess.eventTitle}</p>
                    <p><strong>Date:</strong> {bookingSuccess.eventDate}</p>
                    <p><strong>Venue:</strong> {bookingSuccess.venue}</p>
                  </div>
                </div>

                {bookingSuccess.qrDataUrl && (
                  <div className="text-center space-y-2">
                    <img
                      src={bookingSuccess.qrDataUrl}
                      alt="Camp QR Pass"
                      className="w-36 h-36 mx-auto rounded-xl border border-slate-200 p-2 bg-white shadow-sm"
                    />
                    <p className="text-[11px] text-slate-500">
                      Show this QR code at the camp entrance for rapid check-in
                    </p>
                  </div>
                )}

                <button
                  onClick={() => {
                    setBookingSuccess(null);
                    setBookingCamp(null);
                    setActiveTab('registrations');
                  }}
                  className="w-full py-3 bg-teal-700 hover:bg-teal-800 text-white font-bold rounded-xl text-xs sm:text-sm"
                >
                  Done & View My Bookings
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-teal-100 text-teal-800">
                    Confirm Reservation
                  </span>
                  <h3 className="text-xl font-black text-slate-900">{getCampTitle(bookingCamp)}</h3>
                </div>

                {bookingError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{bookingError}</span>
                  </div>
                )}

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs text-slate-700">
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-500">Participant Name:</span>
                    <span className="font-bold text-slate-900">{user?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-500">Contact Number:</span>
                    <span className="font-bold text-slate-900">{user?.mobile || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-500">Camp Date:</span>
                    <span className="font-bold text-slate-900">{bookingCamp.date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-500">Timing:</span>
                    <span className="font-bold text-slate-900">{bookingCamp.start_time} - {bookingCamp.end_time}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-semibold text-slate-500">Venue:</span>
                    <span className="font-bold text-slate-900 text-right">{bookingCamp.venue}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setBookingCamp(null);
                      setBookingError(null);
                    }}
                    className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={isBooking}
                    onClick={() => handleConfirmBooking(bookingCamp)}
                    className="flex-1 py-3 bg-teal-700 hover:bg-teal-800 text-white rounded-xl text-xs font-black shadow-md transition-all disabled:opacity-50"
                  >
                    {isBooking ? 'Confirming...' : 'Confirm Booking'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* QR Code Pass Modal */}
      {activeQR && (
        <QRCodeModal
          onClose={() => setActiveQR(null)}
          registrationCode={activeQR.code}
          eventTitle={activeQR.title}
          qrDataUrl={activeQR.qrUrl}
        />
      )}
    </div>
  );
};
