import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { QRScannerModal } from '../components/QRScannerModal';
import {
  Building2,
  Calendar,
  Plus,
  CheckCircle2,
  AlertCircle,
  QrCode,
  Edit3,
  XCircle,
  RefreshCw,
  ShieldCheck,
  Eye,
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

// -------------------------------------------------------------
// 1. NGO LOGIN PAGE
// -------------------------------------------------------------
export const NGOLoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      await login(email, password, 'NGO');
      navigate('/ngo/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'NGO login failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 max-w-md py-12">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-soft space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-emerald-100 text-emerald-800 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <Building2 className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-emerald-950">NGO Partner Portal</h1>
          <p className="text-xs text-slate-500 font-medium">
            Manage your verified community health camps and attendance
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-slate-800 uppercase">Registered Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="contact@yourngo.org"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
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
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-black py-3 rounded-xl shadow-md transition-all text-sm disabled:opacity-50"
          >
            {isSubmitting ? 'Authenticating...' : 'Sign In to NGO Dashboard'}
          </button>
        </form>

        <div className="pt-2 text-center text-xs text-slate-500 font-semibold space-y-1">
          <p>
            Not registered yet?{' '}
            <Link to="/ngo/register" className="text-emerald-800 font-bold hover:underline">
              Submit NGO Verification
            </Link>
          </p>
          <p>
            <Link to="/auth-portal" className="text-slate-500 hover:underline">
              ← Switch Portal
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 2. NGO REGISTER PAGE
// -------------------------------------------------------------
export const NGORegisterPage: React.FC = () => {
  const { ngoRegister } = useAuth();
  const navigate = useNavigate();

  const [organizationName, setOrganizationName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobile, setMobile] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Mira-Bhayandar');
  const [district, setDistrict] = useState('Thane');
  const [state, setState] = useState('Maharashtra');
  const [website, setWebsite] = useState('');
  const [purpose, setPurpose] = useState('');
  const [areaOfWork, setAreaOfWork] = useState('Community Preventive Health');
  const [documents, setDocuments] = useState('');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      await ngoRegister({
        organizationName,
        registrationNumber,
        contactPerson,
        email,
        password,
        mobile,
        address,
        city,
        district,
        state,
        website,
        purpose,
        areaOfWork,
        documents,
      });
      navigate('/ngo/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'NGO registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 max-w-xl py-12">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-soft space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-emerald-100 text-emerald-800 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <Building2 className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-emerald-950">NGO Partner Registration</h1>
          <p className="text-xs text-slate-500 font-medium">
            Register your non-profit organization for administrator verification to publish healthcare camps
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-slate-800 uppercase">Organization Legal Name *</label>
            <input
              type="text"
              required
              value={organizationName}
              onChange={(e) => setOrganizationName(e.target.value)}
              placeholder="e.g. Seva Sathi Foundation"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">Govt Reg. / Trust No. *</label>
              <input
                type="text"
                required
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                placeholder="e.g. MH/2019/00981"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">Primary Contact Person *</label>
              <input
                type="text"
                required
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                placeholder="Dr. Rajesh Mehta"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">Official Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contact@organization.org"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">Mobile Number *</label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="10-digit mobile"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-slate-800 uppercase">Password *</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">District</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">State</label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-slate-800 uppercase">Registered Address</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Office / Clinic Address"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-slate-800 uppercase">Website</label>
            <input
              type="text"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://example.org"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-slate-800 uppercase">Purpose</label>
            <input
              type="text"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Primary health focus or objective"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-slate-800 uppercase">Area of Work</label>
            <input
              type="text"
              value={areaOfWork}
              onChange={(e) => setAreaOfWork(e.target.value)}
              placeholder="Community Preventive Health"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-slate-800 uppercase">Verification Document (PDF Link / Drive URL)</label>
            <input
              type="text"
              value={documents}
              onChange={(e) => setDocuments(e.target.value)}
              placeholder="https://drive.google.com/... or Registration Certificate link"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-black py-3 rounded-xl shadow-md transition-all text-sm disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting Details...' : 'Submit Verification Request'}
          </button>
        </form>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 3. NGO DASHBOARD PAGE
// -------------------------------------------------------------
export const NGODashboardPage: React.FC = () => {
  const { user, token, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'camps' | 'attendance' | 'profile'>('camps');
  const [camps, setCamps] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [loadingCamps, setLoadingCamps] = useState(true);

  // Create / Edit Camp modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCamp, setEditingCamp] = useState<any | null>(null);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [showPreview, setShowPreview] = useState(false);

  // Form fields
  const [campTitle, setCampTitle] = useState('');
  const [campDesc, setCampDesc] = useState('');
  const [category, setCategory] = useState('general');
  const [campDate, setCampDate] = useState('');
  const [startTime, setStartTime] = useState('09:00 AM');
  const [endTime, setEndTime] = useState('02:00 PM');
  const [venue, setVenue] = useState('');
  const [locality, setLocality] = useState('Mira Road');
  const [city, setCity] = useState('Mira-Bhayandar');
  const [district, setDistrict] = useState('Thane');
  const [state, setState] = useState('Maharashtra');
  const [services, setServices] = useState('Vision Test, Blood Pressure, Blood Sugar, General Consultation');
  const [eligibility, setEligibility] = useState('Open for all citizens');
  const [deadline, setDeadline] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [bannerUrl, setBannerUrl] = useState('https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&auto=format&fit=crop&q=80');
  const [capacity, setCapacity] = useState('100');

  // Multilingual translations for camp
  const [titleMr, setTitleMr] = useState('');
  const [descMr, setDescMr] = useState('');
  const [titleHi, setTitleHi] = useState('');
  const [descHi, setDescHi] = useState('');
  const [titleGu, setTitleGu] = useState('');
  const [descGu, setDescGu] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [isSavingCamp, setIsSavingCamp] = useState(false);

  // Attendance Desk state
  const [selectedCampId, setSelectedCampId] = useState<number | null>(null);
  const [attendees, setAttendees] = useState<any[]>([]);
  const [loadingAttendees, setLoadingAttendees] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [checkinMsg, setCheckinMsg] = useState<string | null>(null);
  const [checkinErr, setCheckinErr] = useState<string | null>(null);

  // Load NGO's own camps
  const fetchMyCamps = async () => {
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
      console.error('Failed to load NGO camps:', err);
    } finally {
      setLoadingCamps(false);
    }
  };

  useEffect(() => {
    fetchMyCamps();
    refreshUser();
  }, [token]);

  // Load Attendees for selected camp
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
    if (selectedCampId) {
      fetchAttendees(selectedCampId);
    }
  }, [selectedCampId]);

  // Open Create Modal
  const handleOpenCreateModal = () => {
    setModalMode('create');
    setEditingCamp(null);
    setCampTitle('');
    setCampDesc('');
    setCategory('general');
    setCampDate('');
    setStartTime('09:00 AM');
    setEndTime('02:00 PM');
    setVenue('');
    setLocality('Mira Road');
    setCity('Mira-Bhayandar');
    setDistrict('Thane');
    setState('Maharashtra');
    setServices('Vision Test, Blood Pressure, Blood Sugar, Doctor Consultation');
    setEligibility('Open for all citizens');
    setDeadline('');
    setContactPhone(user?.mobile || '');
    setCapacity('100');
    setTitleMr('');
    setDescMr('');
    setTitleHi('');
    setDescHi('');
    setTitleGu('');
    setDescGu('');
    setShowPreview(false);
    setFormError(null);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (camp: any) => {
    setModalMode('edit');
    setEditingCamp(camp);
    setCampTitle(camp.title);
    setCampDesc(camp.description);
    setCategory(camp.category);
    setCampDate(camp.date);
    setStartTime(camp.start_time);
    setEndTime(camp.end_time);
    setVenue(camp.venue);
    setLocality(camp.locality);
    setCity(camp.city || 'Mira-Bhayandar');
    setDistrict(camp.district || 'Thane');
    setState(camp.state || 'Maharashtra');
    setServices(camp.services || '');
    setEligibility(camp.eligibility || 'Open for all');
    setDeadline(camp.registration_deadline || camp.date);
    setContactPhone(camp.contact_phone || '');
    setBannerUrl(camp.banner_url || '');
    setCapacity(String(camp.capacity));
    setTitleMr(camp.title_mr || '');
    setDescMr(camp.desc_mr || '');
    setTitleHi(camp.title_hi || '');
    setDescHi(camp.desc_hi || '');
    setTitleGu(camp.title_gu || '');
    setDescGu(camp.desc_gu || '');
    setShowPreview(false);
    setFormError(null);
    setIsModalOpen(true);
  };

  // Submit Save or Submit for Approval
  const handleSaveCamp = async (isDraft: boolean) => {
    if (!campTitle.trim() || !campDesc.trim() || !campDate || !venue.trim()) {
      setFormError('Please fill all mandatory fields (Title, Description, Date, Venue).');
      return;
    }
    setIsSavingCamp(true);
    setFormError(null);

    const payload = {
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
      eligibility,
      registrationDeadline: deadline || campDate,
      contactPhone,
      contactEmail: user?.email,
      bannerUrl,
      capacity: parseInt(capacity, 10) || 50,
      isDraft,
      submitForApproval: !isDraft,
      titleMr,
      descMr,
      titleHi,
      descHi,
      titleGu,
      descGu,
    };

    try {
      const url = modalMode === 'create' ? '/api/events' : `/api/events/${editingCamp.id}`;
      const method = modalMode === 'create' ? 'POST' : 'PUT';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save healthcare camp.');

      setIsModalOpen(false);
      fetchMyCamps();
    } catch (err: any) {
      setFormError(err.message || 'Operation failed.');
    } finally {
      setIsSavingCamp(false);
    }
  };

  // Cancel Camp
  const handleCancelCamp = async (campId: number, title: string) => {
    if (!window.confirm(`Are you sure you want to cancel "${title}"? All registered patients will be notified automatically.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/events/${campId}/cancel`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        alert('Camp cancelled and registered citizens notified.');
        fetchMyCamps();
      } else {
        alert(data.error || 'Failed to cancel camp.');
      }
    } catch (err) {
      alert('Network error while cancelling camp.');
    }
  };

  // Manual Check-in
  const handleManualCheckin = async (code: string) => {
    if (!code.trim()) return;
    setCheckinMsg(null);
    setCheckinErr(null);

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
      if (!res.ok) throw new Error(data.error || 'Check-in failed.');

      setCheckinMsg(`Checked in ${data.attendeeName} (${data.registrationCode}) successfully!`);
      setManualCode('');
      if (selectedCampId) fetchAttendees(selectedCampId);
    } catch (err: any) {
      setCheckinErr(err.message || 'Check-in failed.');
    }
  };

  // Filter camps list
  const filteredCamps = camps.filter((c) => {
    if (statusFilter === 'all') return true;
    return c.status === statusFilter;
  });

  const isVerified = user?.verificationStatus === 'VERIFIED';

  return (
    <div className="container mx-auto px-4 max-w-6xl py-8 space-y-8">
      {/* Verification Notice Banner */}
      {!isVerified ? (
        <div className="bg-amber-50 border-2 border-amber-300 p-6 rounded-3xl flex items-start gap-4 shadow-sm">
          <AlertCircle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h3 className="font-black text-amber-950 text-base">Account Pending Administrator Verification</h3>
            <p className="text-xs text-amber-800 leading-relaxed font-medium">
              Your NGO registration has been submitted and is currently being reviewed by the platform administrator. You can prepare and save camp listings as drafts. Once approved, your camps will be published to the public portal.
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-gradient-to-r from-emerald-800 to-teal-950 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="bg-emerald-500/20 text-emerald-300 text-xs font-bold px-2.5 py-0.5 rounded-full border border-emerald-400/40 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                Verified NGO Partner
              </span>
              <span className="text-xs text-emerald-200">📍 Mira-Bhayandar</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">{user?.name}</h1>
            <p className="text-xs sm:text-sm text-emerald-100 font-medium">
              Create and manage community healthcare camps, verify attendance, and view participant registrations
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleOpenCreateModal}
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-teal-950 font-black rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span>Create Healthcare Camp</span>
            </button>
          </div>
        </div>
      )}

      {/* Overview Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <p className="text-[11px] font-extrabold uppercase text-slate-500">Total Camps</p>
          <p className="text-2xl sm:text-3xl font-black text-slate-900">{camps.length}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <p className="text-[11px] font-extrabold uppercase text-emerald-700">Live Published</p>
          <p className="text-2xl sm:text-3xl font-black text-emerald-800">
            {camps.filter((c) => c.status === 'PUBLISHED').length}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <p className="text-[11px] font-extrabold uppercase text-amber-700">Pending Review</p>
          <p className="text-2xl sm:text-3xl font-black text-amber-800">
            {camps.filter((c) => c.status === 'PENDING_APPROVAL').length}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <p className="text-[11px] font-extrabold uppercase text-teal-700">Drafts</p>
          <p className="text-2xl sm:text-3xl font-black text-teal-800">
            {camps.filter((c) => c.status === 'DRAFT').length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-slate-100 p-1.5 rounded-2xl flex flex-wrap text-xs font-bold text-slate-600 gap-1">
        <button
          onClick={() => setActiveTab('camps')}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'camps' ? 'bg-white text-emerald-950 shadow-sm' : 'hover:text-slate-900'
          }`}
        >
          <Calendar className="w-4 h-4 text-emerald-600" />
          <span>My Camps Directory ({camps.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('attendance');
            if (!selectedCampId && camps.length > 0) {
              setSelectedCampId(camps[0].id);
            }
          }}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'attendance' ? 'bg-white text-emerald-950 shadow-sm' : 'hover:text-slate-900'
          }`}
        >
          <QrCode className="w-4 h-4 text-emerald-600" />
          <span>Attendance & Check-in Desk</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all ${
            activeTab === 'profile' ? 'bg-white text-emerald-950 shadow-sm' : 'hover:text-slate-900'
          }`}
        >
          <Building2 className="w-4 h-4 text-emerald-600" />
          <span>NGO Credentials & Docs</span>
        </button>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* TAB 1: CAMPS DIRECTORY */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'camps' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              {['all', 'PUBLISHED', 'PENDING_APPROVAL', 'DRAFT', 'REJECTED', 'CANCELLED'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl border transition-all ${
                    statusFilter === st
                      ? 'bg-emerald-800 text-white border-emerald-800'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {st === 'all' ? 'All Camps' : st.replace('_', ' ')}
                </button>
              ))}
            </div>

            <button
              onClick={fetchMyCamps}
              className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh List
            </button>
          </div>

          {loadingCamps ? (
            <div className="text-center py-16 space-y-3">
              <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto" />
              <p className="text-xs font-bold text-slate-500">Loading your organization camps...</p>
            </div>
          ) : filteredCamps.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-lg font-bold text-slate-800">No Camps Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                You haven't created any camps matching this status filter.
              </p>
              <button
                onClick={handleOpenCreateModal}
                className="mt-2 px-5 py-2.5 bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-sm"
              >
                Create New Healthcare Camp
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredCamps.map((camp) => {
                const statusColors: Record<string, string> = {
                  PUBLISHED: 'bg-emerald-100 text-emerald-800 border-emerald-300',
                  PENDING_APPROVAL: 'bg-amber-100 text-amber-800 border-amber-300',
                  DRAFT: 'bg-slate-100 text-slate-700 border-slate-300',
                  REJECTED: 'bg-rose-100 text-rose-800 border-rose-300',
                  CANCELLED: 'bg-red-100 text-red-900 border-red-300',
                };

                return (
                  <div
                    key={camp.id}
                    className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="space-y-1 max-w-2xl">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-[11px] font-black uppercase px-2.5 py-0.5 rounded-full border ${
                              statusColors[camp.status] || 'bg-slate-100'
                            }`}
                          >
                            {camp.status.replace('_', ' ')}
                          </span>
                          <span className="text-xs text-slate-500 font-bold uppercase">{camp.category}</span>
                        </div>
                        <h3 className="text-xl font-black text-slate-900">{camp.title}</h3>
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">{camp.description}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleOpenEditModal(camp)}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        {camp.status !== 'CANCELLED' && (
                          <button
                            onClick={() => handleCancelCamp(camp.id, camp.title)}
                            className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {camp.rejection_reason && (
                      <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-800 space-y-0.5">
                        <span className="font-extrabold uppercase text-[10px]">Administrator Revision Feedback:</span>
                        <p className="font-medium">{camp.rejection_reason}</p>
                      </div>
                    )}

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
                        <span className="font-bold text-slate-900">
                          {camp.registered_count} / {camp.capacity} Booked
                        </span>
                      </div>
                      <div>
                        <span className="block text-[10px] font-extrabold uppercase text-slate-400">Attendance</span>
                        <button
                          onClick={() => {
                            setSelectedCampId(camp.id);
                            setActiveTab('attendance');
                          }}
                          className="text-emerald-700 hover:underline font-bold"
                        >
                          Open Check-in Desk →
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 2: ATTENDANCE & CHECK-IN DESK */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'attendance' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-black text-slate-900">Camp Attendance Desk</h2>
                <p className="text-xs text-slate-500">Scan QR codes or enter registration numbers to record patient arrival</p>
              </div>

              <div className="w-full sm:w-72">
                <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">Select Camp</label>
                <select
                  value={selectedCampId || ''}
                  onChange={(e) => setSelectedCampId(parseInt(e.target.value, 10))}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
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
                className="px-5 py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-black shadow-md flex items-center gap-2"
              >
                <QrCode className="w-4 h-4" />
                <span>Launch Camera QR Scanner</span>
              </button>

              <div className="flex-1 flex gap-2 min-w-[260px]">
                <input
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="e.g. AS-2026-123456"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  onClick={() => handleManualCheckin(manualCode)}
                  className="px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold"
                >
                  Check In
                </button>
              </div>
            </div>

            {checkinMsg && (
              <div className="p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-xl text-xs font-bold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-700" />
                <span>{checkinMsg}</span>
              </div>
            )}

            {checkinErr && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{checkinErr}</span>
              </div>
            )}
          </div>

          {/* Attendees List */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-black text-slate-900">
                Registered Patients List ({attendees.length})
              </h3>
              <span className="text-xs font-bold text-emerald-700">
                {attendees.filter((a) => a.checked_in).length} Checked In
              </span>
            </div>

            {loadingAttendees ? (
              <div className="text-center py-10">
                <div className="w-8 h-8 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mx-auto" />
              </div>
            ) : attendees.length === 0 ? (
              <p className="text-center py-8 text-xs text-slate-400 font-bold">
                No registrations recorded for this camp yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase text-slate-500">
                      <th className="py-2.5 px-3">Reg. Code</th>
                      <th className="py-2.5 px-3">Participant Name</th>
                      <th className="py-2.5 px-3">Mobile</th>
                      <th className="py-2.5 px-3">Age / Gender</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Attendance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                    {attendees.map((att) => (
                      <tr key={att.id} className="hover:bg-slate-50/80">
                        <td className="py-3 px-3 font-mono font-bold text-slate-900">{att.registration_code}</td>
                        <td className="py-3 px-3 font-bold text-slate-900">{att.user_name}</td>
                        <td className="py-3 px-3">{att.user_mobile || '-'}</td>
                        <td className="py-3 px-3">{att.user_age ? `${att.user_age} yrs` : '-'} / {att.user_gender || '-'}</td>
                        <td className="py-3 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                              att.status === 'CONFIRMED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {att.status}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          {att.checked_in ? (
                            <span className="text-emerald-700 font-black text-[11px] flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Checked In ({att.checked_in_at?.slice(11, 16)})
                            </span>
                          ) : (
                            <button
                              onClick={() => handleManualCheckin(att.registration_code)}
                              className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-[11px] font-bold border border-emerald-200"
                            >
                              Record Arrival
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
      {/* TAB 3: NGO PROFILE & CREDENTIALS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'profile' && (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6 max-w-xl mx-auto">
          <div className="text-center space-y-1">
            <h2 className="text-xl font-black text-slate-900">Organization Credentials</h2>
            <p className="text-xs text-slate-500">Official NGO verification details submitted to Mira-Bhayandar</p>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            <div className="py-3 flex justify-between">
              <span className="font-extrabold text-slate-500 uppercase">Verification Status</span>
              <span className={`font-black uppercase px-2 py-0.5 rounded-md ${
                user?.verificationStatus === 'VERIFIED' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
              }`}>
                {user?.verificationStatus}
              </span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="font-extrabold text-slate-500 uppercase">Organization Name</span>
              <span className="font-bold text-slate-900">{user?.name}</span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="font-extrabold text-slate-500 uppercase">Registered Email</span>
              <span className="font-bold text-slate-900">{user?.email}</span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="font-extrabold text-slate-500 uppercase">Contact Mobile</span>
              <span className="font-bold text-slate-900">{user?.mobile || 'Not set'}</span>
            </div>
            <div className="py-3 flex justify-between">
              <span className="font-extrabold text-slate-500 uppercase">Operating Locality</span>
              <span className="font-bold text-slate-900">{user?.locality}, {user?.city}</span>
            </div>
          </div>

          <div className="pt-2 flex gap-3">
            <button
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="w-full py-2.5 bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 rounded-xl font-bold text-xs transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* CREATE / EDIT CAMP MODAL WITH LIVE PREVIEW */}
      {/* ------------------------------------------------------------- */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-xl font-black text-slate-900">
                  {modalMode === 'create' ? 'Create New Healthcare Camp' : 'Edit Healthcare Camp'}
                </h3>
                <p className="text-xs text-slate-500">
                  Enter camp details, medical services, timings, and multilingual translations
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowPreview(!showPreview)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors flex items-center gap-1.5 ${
                    showPreview ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>{showPreview ? 'Back to Form' : 'Live Preview'}</span>
                </button>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>
            </div>

            {formError && (
              <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {showPreview ? (
              /* LIVE PREVIEW */
              <div className="space-y-4">
                <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                  {bannerUrl && (
                    <img src={bannerUrl} alt="Preview" className="h-44 w-full object-cover" />
                  )}
                  <div className="p-5 space-y-3">
                    <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      {category}
                    </span>
                    <h4 className="text-lg font-black text-slate-900">{campTitle || 'Healthcare Camp Title'}</h4>
                    <p className="text-xs text-slate-600">{campDesc || 'Description of the healthcare camp services and details.'}</p>

                    <div className="text-xs font-semibold text-slate-600 space-y-1.5 pt-2 border-t border-slate-100">
                      <p><strong>Date & Time:</strong> {campDate || 'YYYY-MM-DD'} ({startTime} - {endTime})</p>
                      <p><strong>Venue:</strong> {venue || 'Camp venue address'}, {locality}, {city}</p>
                      <p><strong>Services:</strong> {services}</p>
                      <p><strong>Capacity:</strong> {capacity} patients</p>
                    </div>
                  </div>
                </div>

                <p className="text-center text-xs text-slate-400 font-medium">
                  This is how the camp card will appear to normal citizens after publication.
                </p>
              </div>
            ) : (
              /* FORM FIELDS */
              <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-slate-800 uppercase">Camp Title *</label>
                  <input
                    type="text"
                    required
                    value={campTitle}
                    onChange={(e) => setCampTitle(e.target.value)}
                    placeholder="e.g. Free Senior Eye & Geriatric Health Screening"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-slate-800 uppercase">Description *</label>
                  <textarea
                    rows={3}
                    required
                    value={campDesc}
                    onChange={(e) => setCampDesc(e.target.value)}
                    placeholder="Detailed explanation of medical camp, tests conducted, and requirements"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-extrabold text-slate-800 uppercase">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="general">General Check-up</option>
                      <option value="senior">Senior Citizens</option>
                      <option value="women">Women's Health</option>
                      <option value="vaccination">Vaccination</option>
                      <option value="awareness">Health Awareness</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-extrabold text-slate-800 uppercase">Camp Date *</label>
                    <input
                      type="date"
                      required
                      value={campDate}
                      onChange={(e) => setCampDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                    </input>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-extrabold text-slate-800 uppercase">Start Time</label>
                    <input
                      type="text"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      placeholder="09:00 AM"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-extrabold text-slate-800 uppercase">End Time</label>
                    <input
                      type="text"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      placeholder="02:00 PM"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-slate-800 uppercase">Venue & Address *</label>
                  <input
                    type="text"
                    required
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                    placeholder="Hall / Clinic / School name, Full Street Address"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-extrabold text-slate-800 uppercase">Locality</label>
                    <input
                      type="text"
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      placeholder="Mira Road"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-extrabold text-slate-800 uppercase">City</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Mira-Bhayandar"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-extrabold text-slate-800 uppercase">State</label>
                    <input
                      type="text"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="Maharashtra"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-extrabold text-slate-800 uppercase">Health Services Offered</label>
                  <input
                    type="text"
                    value={services}
                    onChange={(e) => setServices(e.target.value)}
                    placeholder="e.g. Cataract Screening, Blood Pressure, Blood Sugar, Free Glasses"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-extrabold text-slate-800 uppercase">Patient Capacity</label>
                    <input
                      type="number"
                      value={capacity}
                      onChange={(e) => setCapacity(e.target.value)}
                      placeholder="100"
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-extrabold text-slate-800 uppercase">Registration Deadline</label>
                    <input
                      type="date"
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                {/* Multilingual Titles & Descriptions */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <p className="text-xs font-extrabold text-slate-800 uppercase">
                    Multilingual Content (Marathi, Hindi, Gujarati)
                  </p>

                  <div className="space-y-2">
                    <input
                      type="text"
                      value={titleMr}
                      onChange={(e) => setTitleMr(e.target.value)}
                      placeholder="शिबिराचे नाव (मराठी) - Marathi Title"
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                    />
                    <input
                      type="text"
                      value={titleHi}
                      onChange={(e) => setTitleHi(e.target.value)}
                      placeholder="शिविर का नाम (हिन्दी) - Hindi Title"
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                    />
                    <input
                      type="text"
                      value={titleGu}
                      onChange={(e) => setTitleGu(e.target.value)}
                      placeholder="શિબિરનું નામ (ગુજરાતી) - Gujarati Title"
                      className="w-full bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleSaveCamp(true)}
                disabled={isSavingCamp}
                className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl font-bold text-xs"
              >
                Save as Draft
              </button>

              <button
                type="button"
                onClick={() => handleSaveCamp(false)}
                disabled={isSavingCamp}
                className="flex-1 py-3 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-black text-xs shadow-md"
              >
                {isSavingCamp ? 'Submitting...' : 'Submit for Admin Approval'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Camera QR Scanner Modal */}
      {isScannerOpen && (
        <QRScannerModal
          onClose={() => setIsScannerOpen(false)}
          onScanSuccess={(scannedCode: string) => {
            setIsScannerOpen(false);
            handleManualCheckin(scannedCode);
          }}
        />
      )}
    </div>
  );
};
