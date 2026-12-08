import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { QRScannerModal } from '../components/QRScannerModal';
import {
  ShieldCheck,
  Calendar,
  Download,
  AlertCircle,
  CheckCircle2,
  Megaphone,
  Plus,
  RefreshCw,
  QrCode,
  FileSpreadsheet,
  XCircle,
  Users,
} from 'lucide-react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';

// -------------------------------------------------------------
// 1. GOVERNMENT LOGIN & ACCESS REQUEST PAGE
// -------------------------------------------------------------
export const GovernmentLoginPage: React.FC = () => {
  const { login, govtRegister } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [mode, setMode] = useState<'login' | 'register'>(
    searchParams.get('mode') === 'register' ? 'register' : 'login'
  );

  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Register form state
  const [organizationName, setOrganizationName] = useState('Mira-Bhayandar Municipal Corporation');
  const [department, setDepartment] = useState('Public Health & Sanitation Department');
  const [departmentType] = useState('Municipal Corporation');
  const [contactPerson, setContactPerson] = useState('');
  const [officialEmail, setOfficialEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [jurisdiction, setJurisdiction] = useState('Mira-Bhayandar Municipal Corporation (MBMC)');
  const [city, setCity] = useState('Mira-Bhayandar');
  const [district, setDistrict] = useState('Thane');
  const [state, setState] = useState('Maharashtra');
  const [documents, setDocuments] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      await login(email, password, 'GOVERNMENT');
      navigate('/government/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'Government portal login failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      await govtRegister({
        organizationName,
        department,
        departmentType,
        contactPerson,
        officialEmail,
        password: regPassword,
        mobile,
        jurisdiction,
        city,
        district,
        state,
        documents,
      });
      navigate('/government/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to submit government verification request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 max-w-xl py-12">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-soft space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-sky-100 text-sky-800 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-sky-950">Government Health Department Portal</h1>
          <p className="text-xs text-slate-500 font-medium">
            Municipal & State Health Authorities: Camp Management, Reports & Public Advisories
          </p>
        </div>

        {/* Toggle Mode */}
        <div className="bg-slate-100 p-1.5 rounded-2xl flex text-xs font-bold text-slate-600">
          <button
            type="button"
            onClick={() => setMode('login')}
            className={`flex-1 py-2 rounded-xl transition-all ${
              mode === 'login' ? 'bg-white text-sky-950 shadow-sm' : 'hover:text-slate-900'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={`flex-1 py-2 rounded-xl transition-all ${
              mode === 'register' ? 'bg-white text-sky-950 shadow-sm' : 'hover:text-slate-900'
            }`}
          >
            Request Official Access
          </button>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {mode === 'login' ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">Official Govt Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="health.dept@mbmc.gov.in"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-sky-800 hover:bg-sky-900 text-white font-black py-3 rounded-xl shadow-md transition-all text-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Authenticating...' : 'Sign In to Government Portal'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">Government Authority Name *</label>
              <input
                type="text"
                required
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-slate-800 uppercase">Department *</label>
                <input
                  type="text"
                  required
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-slate-800 uppercase">Designation / Contact Person *</label>
                <input
                  type="text"
                  required
                  value={contactPerson}
                  onChange={(e) => setContactPerson(e.target.value)}
                  placeholder="e.g. Dr. Sunita Patil, CMO"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-slate-800 uppercase">Official Email *</label>
                <input
                  type="email"
                  required
                  value={officialEmail}
                  onChange={(e) => setOfficialEmail(e.target.value)}
                  placeholder="name@gov.in"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-slate-800 uppercase">Official Mobile *</label>
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="10-digit number"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">Password *</label>
              <input
                type="password"
                required
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">Jurisdiction *</label>
              <input
                type="text"
                required
                value={jurisdiction}
                onChange={(e) => setJurisdiction(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-slate-800 uppercase">City</label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-slate-800 uppercase">District</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-slate-800 uppercase">State</label>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">Authorization Letter / Order Link</label>
              <input
                type="text"
                value={documents}
                onChange={(e) => setDocuments(e.target.value)}
                placeholder="Official authorization order / Government ID card link"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-sky-800 hover:bg-sky-900 text-white font-black py-3 rounded-xl shadow-md transition-all text-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Submitting Verification Request...' : 'Submit Official Access Request'}
            </button>
          </form>
        )}

        <div className="pt-2 text-center text-xs text-slate-500">
          <Link to="/auth-portal" className="text-slate-600 font-bold hover:underline">
            ← Back to Portals Directory
          </Link>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 2. GOVERNMENT DASHBOARD
// -------------------------------------------------------------
export const GovernmentDashboardPage: React.FC = () => {
  const { user, token, refreshUser } = useAuth();

  const [activeTab, setActiveTab] = useState<'camps' | 'attendance' | 'reports' | 'alerts'>('camps');
  const [camps, setCamps] = useState<any[]>([]);
  const [loadingCamps, setLoadingCamps] = useState(true);

  // New camp modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [campTitle, setCampTitle] = useState('');
  const [campDesc, setCampDesc] = useState('');
  const [category, setCategory] = useState('vaccination');
  const [campDate, setCampDate] = useState('');
  const startTime = '08:30 AM';
  const endTime = '01:30 PM';
  const [venue, setVenue] = useState('');
  const locality = 'Indralok';
  const city = 'Mira-Bhayandar';
  const district = 'Thane';
  const state = 'Maharashtra';
  const [services, setServices] = useState('MR Vaccine, Polio Drops, Antenatal Checkup');
  const [capacity, setCapacity] = useState('200');
  const [formErr, setFormErr] = useState<string | null>(null);
  const [isSubmittingCamp, setIsSubmittingCamp] = useState(false);

  // New Alert modal
  const [alertTitle, setAlertTitle] = useState('');
  const [alertDesc, setAlertDesc] = useState('');
  const [alertPrev, setAlertPrev] = useState('');
  const [alertCategory, setAlertCategory] = useState('monsoon');
  const [alertSeverity, setAlertSeverity] = useState('URGENT');
  const [alertSuccess, setAlertSuccess] = useState<string | null>(null);

  // Attendance desk
  const [selectedCampId, setSelectedCampId] = useState<number | null>(null);
  const [attendees, setAttendees] = useState<any[]>([]);
  const [, setLoadingAttendees] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [checkinMsg, setCheckinMsg] = useState<string | null>(null);

  const fetchGovtCamps = async () => {
    if (!token) return;
    try {
      setLoadingCamps(true);
      const res = await fetch('/api/events-organizer/my', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCamps(data);
      }
    } catch (err) {
      console.error('Failed to load govt camps:', err);
    } finally {
      setLoadingCamps(false);
    }
  };

  useEffect(() => {
    fetchGovtCamps();
    refreshUser();
  }, [token]);

  const fetchAttendees = async (campId: number) => {
    try {
      setLoadingAttendees(true);
      const res = await fetch(`/api/events/${campId}/registrations`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setAttendees(data);
      }
    } catch (err) {
      console.error('Failed to load attendees:', err);
    } finally {
      setLoadingAttendees(false);
    }
  };

  useEffect(() => {
    if (selectedCampId) fetchAttendees(selectedCampId);
  }, [selectedCampId]);

  const handleCreateGovtCamp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campTitle.trim() || !campDesc.trim() || !campDate || !venue.trim()) {
      setFormErr('Please fill all mandatory fields.');
      return;
    }
    setIsSubmittingCamp(true);
    setFormErr(null);

    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: campTitle,
          description: campDesc,
          category,
          date: campDate,
          startTime,
          endTime,
          venue,
          locality,
          city,
          district,
          state,
          services,
          capacity: parseInt(capacity, 10) || 100,
          isDraft: false,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create camp.');

      setIsModalOpen(false);
      setCampTitle('');
      setCampDesc('');
      setVenue('');
      fetchGovtCamps();
    } catch (err: any) {
      setFormErr(err.message || 'Error creating camp.');
    } finally {
      setIsSubmittingCamp(false);
    }
  };

  const handleCreateAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: alertTitle,
          description: alertDesc,
          prevention: alertPrev,
          category: alertCategory,
          severity: alertSeverity,
          locality: 'Mira-Bhayandar',
          source: user?.name || 'MBMC Health Dept',
        }),
      });
      if (res.ok) {
        setAlertSuccess('Official Public Health Advisory issued successfully!');
        setAlertTitle('');
        setAlertDesc('');
        setAlertPrev('');
        setTimeout(() => setAlertSuccess(null), 4000);
      }
    } catch (err) {
      alert('Failed to publish alert.');
    }
  };

  const handleManualCheckin = async (code: string) => {
    if (!code.trim()) return;
    try {
      const res = await fetch('/api/attendance/checkin', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          registrationCode: code.trim(),
          eventId: selectedCampId,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setCheckinMsg(`Checked in ${data.attendeeName} (${data.registrationCode})!`);
        setManualCode('');
        if (selectedCampId) fetchAttendees(selectedCampId);
      } else {
        alert(data.error || 'Check-in failed.');
      }
    } catch (err) {
      alert('Check-in network error.');
    }
  };

  // CSV Download
  const handleDownloadCSV = (eventId?: number) => {
    const url = eventId
      ? `/api/events-export/csv?eventId=${eventId}`
      : '/api/events-export/csv';
    window.open(url, '_blank');
  };

  return (
    <div className="container mx-auto px-4 max-w-6xl py-8 space-y-8">
      {/* Department Banner */}
      <div className="bg-gradient-to-r from-sky-900 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-sky-500/20 text-sky-200 text-xs font-bold px-2.5 py-0.5 rounded-full border border-sky-400/30 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              Official Government Department
            </span>
            <span className="text-xs text-sky-300">Jurisdiction: Mira-Bhayandar</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">{user?.name}</h1>
          <p className="text-xs sm:text-sm text-sky-100/90 font-medium max-w-2xl">
            Municipal Public Health Supervision, Public Immunization Programs, Epidemiological Advisories & Regional Healthcare Data
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleDownloadCSV()}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold border border-white/20 flex items-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export Regional CSV</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-5 py-2.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-black rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Create Health Camp</span>
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <p className="text-[11px] font-extrabold uppercase text-slate-500">Government Camps</p>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">{camps.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <p className="text-[11px] font-extrabold uppercase text-sky-700">Published Live</p>
          <p className="text-2xl sm:text-3xl font-black text-sky-800">
            {camps.filter((c) => c.status === 'PUBLISHED').length}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <p className="text-[11px] font-extrabold uppercase text-emerald-700">Total Bookings</p>
          <p className="text-2xl sm:text-3xl font-black text-emerald-800">
            {camps.reduce((acc, c) => acc + (c.registered_count || 0), 0)}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <p className="text-[11px] font-extrabold uppercase text-amber-700">Pending Review</p>
          <p className="text-2xl sm:text-3xl font-black text-amber-800">
            {camps.filter((c) => c.status === 'PENDING_APPROVAL').length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-slate-100 p-1.5 rounded-2xl flex flex-wrap text-xs font-bold text-slate-600 gap-1">
        <button
          onClick={() => setActiveTab('camps')}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'camps' ? 'bg-white text-sky-950 shadow-sm' : 'hover:text-slate-900'
          }`}
        >
          <Calendar className="w-4 h-4 text-sky-700" />
          <span>Department Camps ({camps.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('attendance');
            if (!selectedCampId && camps.length > 0) setSelectedCampId(camps[0].id);
          }}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'attendance' ? 'bg-white text-sky-950 shadow-sm' : 'hover:text-slate-900'
          }`}
        >
          <QrCode className="w-4 h-4 text-sky-700" />
          <span>Attendance & Verification</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'reports' ? 'bg-white text-sky-950 shadow-sm' : 'hover:text-slate-900'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4 text-sky-700" />
          <span>Reports & CSV Export</span>
        </button>

        <button
          onClick={() => setActiveTab('alerts')}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'alerts' ? 'bg-white text-sky-950 shadow-sm' : 'hover:text-slate-900'
          }`}
        >
          <Megaphone className="w-4 h-4 text-sky-700" />
          <span>Issue Health Advisories</span>
        </button>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* TAB 1: CAMPS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'camps' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-slate-900">Municipal & Departmental Health Camps</h2>
            <button
              onClick={fetchGovtCamps}
              className="text-xs font-bold text-sky-800 hover:underline flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh List
            </button>
          </div>

          {loadingCamps ? (
            <div className="text-center py-16">
              <div className="w-10 h-10 border-4 border-sky-600 border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : camps.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-lg font-bold text-slate-800">No Camps Created Yet</h3>
              <p className="text-xs text-slate-500">
                Create and organize public health drives for vaccination, maternal care, or epidemic screening.
              </p>
              <button
                onClick={() => setIsModalOpen(true)}
                className="mt-2 px-5 py-2.5 bg-sky-800 text-white rounded-xl text-xs font-bold"
              >
                Create Health Camp
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {camps.map((camp) => (
                <div key={camp.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-300">
                          {camp.status}
                        </span>
                        <span className="text-xs text-slate-500 font-bold uppercase">{camp.category}</span>
                      </div>
                      <h3 className="text-lg font-black text-slate-900">{camp.title}</h3>
                      <p className="text-xs text-slate-600 line-clamp-2">{camp.description}</p>
                    </div>

                    <button
                      onClick={() => handleDownloadCSV(camp.id)}
                      className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Attendees CSV</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-slate-600 font-semibold border-t border-slate-100 pt-3">
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase text-slate-400">Date & Time</span>
                      <span>{camp.date} ({camp.start_time})</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase text-slate-400">Venue</span>
                      <span className="truncate block">{camp.venue}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase text-slate-400">Capacity</span>
                      <span className="font-bold text-slate-900">{camp.registered_count} / {camp.capacity} Registered</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase text-slate-400">Location</span>
                      <span>{camp.city || 'Mira-Bhayandar'}, {camp.district || 'Thane'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 2: ATTENDANCE */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'attendance' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-slate-900">Government Health Camp Check-in</h2>
                <p className="text-xs text-slate-500">Record attendance of participants and verify vaccination/screening status</p>
              </div>

              <div className="w-full sm:w-72">
                <select
                  value={selectedCampId || ''}
                  onChange={(e) => setSelectedCampId(parseInt(e.target.value, 10))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                >
                  {camps.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title} ({c.date})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => setIsScannerOpen(true)}
                className="px-5 py-3 bg-sky-800 hover:bg-sky-900 text-white rounded-xl text-xs font-black shadow-md flex items-center gap-2"
              >
                <QrCode className="w-4 h-4" />
                <span>Camera QR Scanner</span>
              </button>

              <div className="flex-1 flex gap-2 min-w-[260px]">
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="e.g. AS-2026-981273"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800"
                />
                <button
                  onClick={() => handleManualCheckin(manualCode)}
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
                >
                  Check In
                </button>
              </div>
            </div>

            {checkinMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>{checkinMsg}</span>
              </div>
            )}
          </div>

          {/* Attendees List */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-black text-slate-900">
              Registrations List ({attendees.length})
            </h3>
            {attendees.length === 0 ? (
              <p className="text-center py-8 text-xs text-slate-400 font-bold">No registered participants found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase text-slate-500">
                      <th className="py-2.5 px-3">Reg Code</th>
                      <th className="py-2.5 px-3">Patient Name</th>
                      <th className="py-2.5 px-3">Contact</th>
                      <th className="py-2.5 px-3">Age / Gender</th>
                      <th className="py-2.5 px-3">Attendance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                    {attendees.map((a) => (
                      <tr key={a.id}>
                        <td className="py-3 px-3 font-mono font-bold text-slate-900">{a.registration_code}</td>
                        <td className="py-3 px-3 font-bold text-slate-900">{a.user_name}</td>
                        <td className="py-3 px-3">{a.user_mobile || '-'}</td>
                        <td className="py-3 px-3">{a.user_age || '-'} / {a.user_gender || '-'}</td>
                        <td className="py-3 px-3">
                          {a.checked_in ? (
                            <span className="text-emerald-700 font-black text-[11px] flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Checked In
                            </span>
                          ) : (
                            <button
                              onClick={() => handleManualCheckin(a.registration_code)}
                              className="px-2.5 py-1 bg-sky-50 text-sky-800 rounded-lg text-[11px] font-bold border border-sky-200"
                            >
                              Check In
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 3: REPORTS & CSV EXPORT */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'reports' && (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-black text-slate-900">Regional Healthcare Reports & CSV Data Export</h2>
            <p className="text-xs text-slate-500">
              Download complete structured datasets for regional epidemiological reporting and department records
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h3 className="font-black text-sm text-slate-900">All Regional Camps Report</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Exports all health camps, locations, dates, capacity, organizer names, and status in standard CSV format.
              </p>
              <button
                onClick={() => handleDownloadCSV()}
                className="w-full py-2.5 bg-sky-800 hover:bg-sky-900 text-white rounded-xl text-xs font-bold shadow-sm flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Download Regional Camps (CSV)</span>
              </button>
            </div>

            <div className="p-6 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="font-black text-sm text-slate-900">Camp Attendee Roster</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Select any camp from your department to download the full patient registry and check-in timestamp log.
              </p>
              {selectedCampId ? (
                <button
                  onClick={() => handleDownloadCSV(selectedCampId)}
                  className="w-full py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-sm flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Active Camp Roster (CSV)</span>
                </button>
              ) : (
                <p className="text-xs font-bold text-slate-400">Please select a camp first.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 4: ISSUE HEALTH ADVISORIES */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'alerts' && (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6 max-w-xl mx-auto">
          <div className="text-center space-y-1">
            <h2 className="text-xl font-black text-slate-900">Issue Official Public Health Advisory</h2>
            <p className="text-xs text-slate-500">
              Publish verified advisories for disease prevention, monsoon outbreaks, or immunization alerts to citizens
            </p>
          </div>

          {alertSuccess && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{alertSuccess}</span>
            </div>
          )}

          <form onSubmit={handleCreateAlert} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">Advisory Title *</label>
              <input
                type="text"
                required
                value={alertTitle}
                onChange={(e) => setAlertTitle(e.target.value)}
                placeholder="e.g. Dengue Prevention & Vector Control Advisory"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">Description *</label>
              <textarea
                rows={3}
                required
                value={alertDesc}
                onChange={(e) => setAlertDesc(e.target.value)}
                placeholder="Details of the advisory, affected wards, and instructions"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">Prevention Guidelines</label>
              <textarea
                rows={2}
                value={alertPrev}
                onChange={(e) => setAlertPrev(e.target.value)}
                placeholder="Actionable steps for residents"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-sky-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-slate-800 uppercase">Category</label>
                <select
                  value={alertCategory}
                  onChange={(e) => setAlertCategory(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                >
                  <option value="monsoon">Monsoon Related</option>
                  <option value="disease">Communicable Disease</option>
                  <option value="vaccination">Vaccination Drive</option>
                  <option value="public_health">General Public Health</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-slate-800 uppercase">Severity Level</label>
                <select
                  value={alertSeverity}
                  onChange={(e) => setAlertSeverity(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                >
                  <option value="INFORMATIONAL">Informational</option>
                  <option value="MODERATE">Moderate Priority</option>
                  <option value="URGENT">Urgent Action Required</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-sky-800 hover:bg-sky-900 text-white font-black rounded-xl text-xs shadow-md transition-all"
            >
              Issue & Broadcast Advisory
            </button>
          </form>
        </div>
      )}

      {/* CREATE CAMP MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-black text-slate-900">Create Official Healthcare Camp</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-700">
                <XCircle className="w-5 h-5" />
              </button>
            </div>

            {formErr && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold">
                {formErr}
              </div>
            )}

            <form onSubmit={handleCreateGovtCamp} className="space-y-3 max-h-[65vh] overflow-y-auto pr-1">
              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-slate-800 uppercase">Camp Title *</label>
                <input
                  type="text"
                  required
                  value={campTitle}
                  onChange={(e) => setCampTitle(e.target.value)}
                  placeholder="e.g. Municipal Pulse Polio Immunization"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-slate-800 uppercase">Description *</label>
                <textarea
                  rows={2}
                  required
                  value={campDesc}
                  onChange={(e) => setCampDesc(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-slate-800 uppercase">Date *</label>
                  <input
                    type="date"
                    required
                    value={campDate}
                    onChange={(e) => setCampDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-slate-800 uppercase">Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                  >
                    <option value="vaccination">Vaccination</option>
                    <option value="general">General Screening</option>
                    <option value="women">Maternal & Child</option>
                    <option value="senior">Senior Citizens</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-extrabold text-slate-800 uppercase">Venue *</label>
                <input
                  type="text"
                  required
                  value={venue}
                  onChange={(e) => setVenue(e.target.value)}
                  placeholder="Primary Health Center (PHC), Street Address"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-slate-800 uppercase">Services</label>
                  <input
                    type="text"
                    value={services}
                    onChange={(e) => setServices(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-slate-800 uppercase">Capacity</label>
                  <input
                    type="number"
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmittingCamp}
                className="w-full py-3 bg-sky-800 hover:bg-sky-900 text-white font-black rounded-xl text-xs shadow-md"
              >
                {isSubmittingCamp ? 'Submitting...' : 'Submit Healthcare Camp'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* QR Scanner */}
      {isScannerOpen && (
        <QRScannerModal
          eventId={selectedCampId || undefined}
          onClose={() => {
            setIsScannerOpen(false);
            if (selectedCampId) fetchAttendees(selectedCampId);
          }}
        />
      )}
    </div>
  );
};
