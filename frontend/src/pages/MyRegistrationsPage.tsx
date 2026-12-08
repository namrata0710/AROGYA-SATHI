import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Award,
  Calendar,
  MapPin,
  QrCode,
  Download,
  AlertCircle,
} from 'lucide-react';
import { QRCodeModal } from '../components/QRCodeModal';
import { useNavigate } from 'react-router-dom';

interface RegistrationRecord {
  id: number;
  registration_code: string;
  user_id: number;
  event_id: number;
  status: 'CONFIRMED' | 'WAITLISTED' | 'CANCELLED';
  qrDataUrl: string;
  created_at: string;
  event_title: string;
  event_date: string;
  start_time: string;
  venue: string;
  locality: string;
  category: string;
}

export const MyRegistrationsPage: React.FC = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();

  const [registrations, setRegistrations] = useState<RegistrationRecord[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<'all' | 'CONFIRMED' | 'WAITLISTED' | 'CANCELLED'>('all');
  const [selectedQrRecord, setSelectedQrRecord] = useState<RegistrationRecord | null>(null);

  const fetchRegistrations = async () => {
    if (!token) {
      setIsLoading(false);
      return;
    }
    try {
      setIsLoading(true);
      const res = await fetch('/api/registrations/my', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setRegistrations(data);
      } else {
        setErrorMsg('Failed to load camp registrations.');
      }
    } catch (err) {
      setErrorMsg('Network error fetching registrations.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRegistrations();
  }, [token]);

  const handleCancelRegistration = async (registrationCode: string) => {
    if (!window.confirm('Are you sure you want to cancel this camp registration?')) return;

    try {
      const res = await fetch('/api/registrations/cancel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ registrationCode }),
      });

      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchRegistrations(); // Refresh list & waitlist promotions
      } else {
        alert(data.error || 'Failed to cancel registration.');
      }
    } catch (err) {
      alert('Error cancelling registration.');
    }
  };

  const handleAddToCalendar = (reg: RegistrationRecord) => {
    const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//Arogy Sathi Mira-Bhayandar//EN
BEGIN:VEVENT
SUMMARY:${reg.event_title}
DESCRIPTION:Registration Code: ${reg.registration_code} - Arogy Sathi Health Camp Check-in
LOCATION:${reg.venue}, ${reg.locality}
DTSTART:${reg.event_date.replace(/-/g, '')}T090000Z
DTEND:${reg.event_date.replace(/-/g, '')}T140000Z
END:VEVENT
END:VCALENDAR`;

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.setAttribute('download', `Camp_${reg.registration_code}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-16 text-center space-y-4">
        <AlertCircle className="w-12 h-12 text-slate-300 mx-auto" />
        <h2 className="text-2xl font-black text-slate-800">Please Log In</h2>
        <p className="text-sm text-slate-600">You must be logged in to view your camp registrations and QR pass.</p>
        <button
          onClick={() => navigate('/login')}
          className="bg-teal-700 text-white font-extrabold px-6 py-2.5 rounded-xl shadow-md"
        >
          Go to Login
        </button>
      </div>
    );
  }

  const filtered = registrations.filter((r) => {
    if (activeTab === 'all') return true;
    return r.status === activeTab;
  });

  return (
    <div className="container mx-auto px-4 max-w-6xl space-y-8 py-8">
      {/* Header */}
      <div className="space-y-2 border-b border-teal-100 pb-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-teal-950 flex items-center gap-3">
              <Award className="w-8 h-8 text-amber-500" /> My Camp Registrations
            </h1>
            <p className="text-sm text-slate-600 font-medium">
              Manage your confirmed, waitlisted, and cancelled health camp passes.
            </p>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-1 bg-slate-100 p-1 rounded-2xl border border-slate-200 text-xs font-black">
            <button
              onClick={() => setActiveTab('all')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                activeTab === 'all' ? 'bg-teal-700 text-white shadow-xs' : 'text-slate-700'
              }`}
            >
              All ({registrations.length})
            </button>
            <button
              onClick={() => setActiveTab('CONFIRMED')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                activeTab === 'CONFIRMED' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-700'
              }`}
            >
              Confirmed
            </button>
            <button
              onClick={() => setActiveTab('WAITLISTED')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                activeTab === 'WAITLISTED' ? 'bg-amber-500 text-teal-950 shadow-xs' : 'text-slate-700'
              }`}
            >
              Waitlisted
            </button>
            <button
              onClick={() => setActiveTab('CANCELLED')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                activeTab === 'CANCELLED' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-700'
              }`}
            >
              Cancelled
            </button>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {errorMsg && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Registrations List */}
      {isLoading ? (
        <div className="text-center py-16 text-slate-500 font-bold">Loading registrations...</div>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-4">
          <Award className="w-12 h-12 text-slate-300 mx-auto stroke-[1.5]" />
          <p className="font-extrabold text-lg text-slate-700">No camp registrations found.</p>
          <button
            onClick={() => navigate('/camps')}
            className="bg-teal-700 text-white font-extrabold px-6 py-2.5 rounded-xl text-sm"
          >
            Find Health Camps Near You
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((reg) => (
            <div
              key={reg.id}
              className={`bg-white p-6 rounded-3xl border shadow-soft flex flex-wrap items-center justify-between gap-6 transition-all ${
                reg.status === 'CONFIRMED'
                  ? 'border-teal-200 hover:border-teal-400'
                  : reg.status === 'WAITLISTED'
                  ? 'border-amber-300 bg-amber-50/20'
                  : 'border-slate-200 opacity-60'
              }`}
            >
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-3">
                  <span className="bg-teal-900 text-white font-mono font-black text-sm px-3.5 py-1 rounded-xl tracking-wider">
                    {reg.registration_code}
                  </span>
                  <span
                    className={`text-xs font-black px-3 py-1 rounded-full uppercase ${
                      reg.status === 'CONFIRMED'
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                        : reg.status === 'WAITLISTED'
                        ? 'bg-amber-100 text-amber-900 border border-amber-300'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {reg.status}
                  </span>
                </div>

                <h3 className="text-xl font-black text-slate-900">{reg.event_title}</h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-slate-600 font-medium">
                  <p className="flex items-center gap-1.5 font-bold text-teal-900">
                    <Calendar className="w-4 h-4 text-teal-600" /> {reg.event_date} ({reg.start_time})
                  </p>
                  <p className="flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" /> {reg.venue},{' '}
                    {reg.locality}
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                {reg.status === 'CONFIRMED' && (
                  <>
                    <button
                      onClick={() => setSelectedQrRecord(reg)}
                      className="bg-teal-700 hover:bg-teal-800 text-white font-black text-xs px-4 py-2.5 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
                    >
                      <QrCode className="w-4 h-4" /> Show QR Check-in
                    </button>
                    <button
                      onClick={() => handleAddToCalendar(reg)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-3.5 py-2.5 rounded-xl transition-colors flex items-center gap-1 border border-slate-300"
                    >
                      <Download className="w-3.5 h-3.5" /> Add Calendar
                    </button>
                    <button
                      onClick={() => handleCancelRegistration(reg.registration_code)}
                      className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs px-3.5 py-2.5 rounded-xl transition-colors"
                    >
                      Cancel
                    </button>
                  </>
                )}

                {reg.status === 'WAITLISTED' && (
                  <button
                    onClick={() => handleCancelRegistration(reg.registration_code)}
                    className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs px-3.5 py-2.5 rounded-xl transition-colors"
                  >
                    Leave Waitlist
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* QR Modal */}
      {selectedQrRecord && (
        <QRCodeModal
          registrationCode={selectedQrRecord.registration_code}
          qrDataUrl={selectedQrRecord.qrDataUrl}
          eventTitle={selectedQrRecord.event_title}
          onClose={() => setSelectedQrRecord(null)}
        />
      )}
    </div>
  );
};
