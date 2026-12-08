import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  Building2,
  Calendar,
  Users,
  AlertCircle,
  RefreshCw,
  FileText,
  Activity,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';

// -------------------------------------------------------------
// 1. ADMIN LOGIN PAGE
// -------------------------------------------------------------
export const AdminLoginPage: React.FC = () => {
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
      await login(email, password, 'ADMIN');
      navigate('/admin/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'Administrator authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 max-w-md py-12">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-soft space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-amber-100 text-amber-900 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-amber-950">Platform Administration</h1>
          <p className="text-xs text-slate-500 font-medium">
            Restricted access for authorized Arogya Sathi system administrators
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
            <label className="block text-xs font-extrabold text-slate-800 uppercase">Administrator Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@arogysathi.in"
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-amber-500"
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
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-amber-700 hover:bg-amber-800 text-white font-black py-3 rounded-xl shadow-md transition-all text-sm disabled:opacity-50"
          >
            {isSubmitting ? 'Authenticating...' : 'Sign In as Administrator'}
          </button>
        </form>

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
// 2. ADMIN DASHBOARD PAGE
// -------------------------------------------------------------
export const AdminDashboardPage: React.FC = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'overview' | 'camps' | 'ngos' | 'govts' | 'users' | 'audit'>('overview');
  // Additional state for data lists and filters
  const [ngos, setNgos] = useState<any[]>([]);
  const [govts, setGovts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [userRoleFilter, setUserRoleFilter] = useState<string>('all');
  const [rejectionModalCamp, setRejectionModalCamp] = useState<any>(null);
  const [rejectionReason, setRejectionReason] = useState<string>('');
  const [stats, setStats] = useState<any | null>(null);
  const [, setLoadingStats] = useState(true);

  // Camps moderation
  const [camps, setCamps] = useState<any[]>([]);
  const [campStatusFilter, setCampStatusFilter] = useState<string>('all');
  const [loadingCamps, setLoadingCamps] = useState(false);
  const [loadingNgos, setLoadingNgos] = useState(false);
  const [loadingGovts, setLoadingGovts] = useState(false);
  const [, setLoadingUsers] = useState(false);

  // Audit logs
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [, setLoadingLogs] = useState(false);

  // Fetch admin overview stats
  const fetchOverview = async () => {
    if (!token) return;
    try {
      setLoadingStats(true);
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error('Failed to load overview:', err);
    } finally {
      setLoadingStats(false);
    }
  };

  // Fetch all camps for moderation
  const fetchModerationCamps = async () => {
    if (!token) return;
    try {
      setLoadingCamps(true);
      const params = new URLSearchParams();
      if (campStatusFilter !== 'all') params.append('status', campStatusFilter);

      const res = await fetch(`/api/admin/events?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setCamps(data);
      }
    } catch (err) {
      console.error('Failed to load moderation camps:', err);
    } finally {
      setLoadingCamps(false);
    }
  };

  // Fetch NGOs
  const fetchNgos = async () => {
    if (!token) return;
    try {
      setLoadingNgos(true);
      const res = await fetch('/api/admin/ngos', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setNgos(data);
      }
    } catch (err) {
      console.error('Failed to load NGOs:', err);
    } finally {
      setLoadingNgos(false);
    }
  };

  // Fetch Government Orgs
  const fetchGovts = async () => {
    if (!token) return;
    try {
      setLoadingGovts(true);
      const res = await fetch('/api/admin/govts', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setGovts(data);
      }
    } catch (err) {
      console.error('Failed to load Govt orgs:', err);
    } finally {
      setLoadingGovts(false);
    }
  };

  // Fetch Users
  const fetchUsers = async () => {
    if (!token) return;
    try {
      setLoadingUsers(true);
      const params = new URLSearchParams();
      if (userRoleFilter !== 'all') params.append('role', userRoleFilter);
      // Search functionality removed; fetch all users matching role filter
      const res = await fetch(`/api/admin/users?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoadingUsers(false);
    }
  };

  // Fetch Audit Logs
  const fetchAuditLogs = async () => {
    if (!token) return;
    try {
      setLoadingLogs(true);
      const res = await fetch('/api/admin/audit-logs', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setAuditLogs(data);
      }
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoadingLogs(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, [token]);

  useEffect(() => {
    if (activeTab === 'camps') fetchModerationCamps();
    if (activeTab === 'ngos') fetchNgos();
    if (activeTab === 'govts') fetchGovts();
    if (activeTab === 'users') fetchUsers();
    if (activeTab === 'audit') fetchAuditLogs();
  }, [activeTab, campStatusFilter, userRoleFilter]);

  // Admin Moderate Camp Status
  const handleModerateCamp = async (campId: number, newStatus: string, reason?: string) => {
    try {
      const res = await fetch(`/api/admin/events/${campId}/status`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus, rejectionReason: reason }),
      });

      const data = await res.json();
      if (res.ok) {
        setRejectionModalCamp(null);
        setRejectionReason('');
        fetchModerationCamps();
        fetchOverview();
      } else {
        alert(data.error || 'Failed to update camp status.');
      }
    } catch (err) {
      alert('Network error while updating camp status.');
    }
  };

  // Admin Verify NGO
  const handleVerifyNGO = async (ngoId: number, status: string) => {
    try {
      const res = await fetch(`/api/admin/ngos/${ngoId}/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchNgos();
        fetchOverview();
      }
    } catch (err) {
      alert('Network error updating NGO status.');
    }
  };

  // Admin Verify Government
  const handleVerifyGovt = async (govtId: number, status: string) => {
    try {
      const res = await fetch(`/api/admin/govts/${govtId}/verify`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        fetchGovts();
        fetchOverview();
      }
    } catch (err) {
      alert('Network error updating Government status.');
    }
  };

  // Admin Toggle User Status
  const handleToggleUserStatus = async (userId: number, currentStatus: string) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    try {
      const res = await fetch(`/api/admin/users/${userId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        fetchUsers();
      }
    } catch (err) {
      alert('Failed to update user status.');
    }
  };

  return (
    <div className="container mx-auto px-4 max-w-6xl py-8 space-y-8">
      {/* Admin Header */}
      <div className="bg-gradient-to-r from-slate-900 to-amber-950 text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-amber-500/20 text-amber-300 text-xs font-bold px-2.5 py-0.5 rounded-full border border-amber-400/40 flex items-center gap-1">
              <ShieldAlert className="w-3.5 h-3.5" />
              Platform Administrator
            </span>
            <span className="text-xs text-amber-200">Arogya Sathi Core Engine</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">Central Administration Console</h1>
          <p className="text-xs sm:text-sm text-amber-100 font-medium">
            Manage camp approvals, verify healthcare organizations, regulate platform users, and review audit trails
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              fetchOverview();
              if (activeTab === 'camps') fetchModerationCamps();
            }}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold border border-white/20 flex items-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Sync</span>
          </button>
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-sm"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <p className="text-[10px] font-extrabold uppercase text-slate-500">Registered Users</p>
          <p className="text-2xl font-black text-slate-900">{stats?.totalUsers || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <p className="text-[10px] font-extrabold uppercase text-emerald-700">Verified NGOs</p>
          <p className="text-2xl font-black text-emerald-800">
            {stats?.verifiedNGOs || 0} <span className="text-xs font-normal text-slate-400">/ {stats?.totalNGOs || 0}</span>
          </p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <p className="text-[10px] font-extrabold uppercase text-sky-700">Verified Govt Depts</p>
          <p className="text-2xl font-black text-sky-800">
            {stats?.verifiedGovt || 0} <span className="text-xs font-normal text-slate-400">/ {stats?.totalGovt || 0}</span>
          </p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <p className="text-[10px] font-extrabold uppercase text-amber-700">Pending Camps</p>
          <p className="text-2xl font-black text-amber-800">{stats?.pendingCamps || 0}</p>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-1">
          <p className="text-[10px] font-extrabold uppercase text-teal-700">Live Camps</p>
          <p className="text-2xl font-black text-teal-800">{stats?.publishedCamps || 0}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-slate-100 p-1.5 rounded-2xl flex flex-wrap text-xs font-bold text-slate-600 gap-1">
        <button
          onClick={() => setActiveTab('camps')}
          className={`flex-1 py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'camps' ? 'bg-white text-amber-950 shadow-sm font-black' : 'hover:text-slate-900'
          }`}
        >
          <Calendar className="w-4 h-4 text-amber-700" />
          <span>Camp Approvals ({stats?.pendingCamps || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('ngos')}
          className={`flex-1 py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'ngos' ? 'bg-white text-amber-950 shadow-sm font-black' : 'hover:text-slate-900'
          }`}
        >
          <Building2 className="w-4 h-4 text-amber-700" />
          <span>NGO Verifications ({stats?.pendingNGOs || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('govts')}
          className={`flex-1 py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'govts' ? 'bg-white text-amber-950 shadow-sm font-black' : 'hover:text-slate-900'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-amber-700" />
          <span>Govt Verifications ({stats?.pendingGovt || 0})</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`flex-1 py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'users' ? 'bg-white text-amber-950 shadow-sm font-black' : 'hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4 text-amber-700" />
          <span>User Accounts</span>
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`flex-1 py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'audit' ? 'bg-white text-amber-950 shadow-sm font-black' : 'hover:text-slate-900'
          }`}
        >
          <Activity className="w-4 h-4 text-amber-700" />
          <span>Audit Logs</span>
        </button>
      </div>

      {/* ------------------------------------------------------------- */}
      {/* TAB 1: CAMP APPROVALS & MODERATION */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'camps' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-black text-slate-900">Healthcare Camp Submissions & Publishing</h2>
            <div className="flex items-center gap-2 text-xs font-bold">
              {['all', 'PENDING_APPROVAL', 'PUBLISHED', 'REJECTED', 'CANCELLED'].map((st) => (
                <button
                  key={st}
                  onClick={() => setCampStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl border transition-all ${
                    campStatusFilter === st
                      ? 'bg-amber-800 text-white border-amber-800'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {st === 'all' ? 'All Camps' : st.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {loadingCamps ? (
            <div className="text-center py-16">
              <div className="w-10 h-10 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : camps.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-2">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="font-bold text-slate-800">No Camps for Review</h3>
              <p className="text-xs text-slate-500">All submitted healthcare camps have been reviewed.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {camps.map((camp) => (
                <div key={camp.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                            camp.status === 'PUBLISHED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : camp.status === 'PENDING_APPROVAL'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {camp.status.replace('_', ' ')}
                        </span>
                        <span className="text-xs font-bold text-slate-400 uppercase">{camp.category}</span>
                        <span className="text-xs text-slate-500">
                          by <strong className="text-slate-800">{camp.organizer_name || camp.ngo_name || 'Partner'}</strong> ({camp.organizer_type})
                        </span>
                      </div>
                      <h3 className="text-lg font-black text-slate-900">{camp.title}</h3>
                      <p className="text-xs text-slate-600 leading-relaxed">{camp.description}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      {camp.status !== 'PUBLISHED' && (
                        <button
                          onClick={() => handleModerateCamp(camp.id, 'PUBLISHED')}
                          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold shadow-sm transition-all"
                        >
                          Approve & Publish Live
                        </button>
                      )}

                      {camp.status !== 'REJECTED' && (
                        <button
                          onClick={() => {
                            setRejectionModalCamp(camp);
                            setRejectionReason('');
                          }}
                          className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-slate-600 font-semibold border-t border-slate-100 pt-3">
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase text-slate-400">Date & Venue</span>
                      <span>{camp.date} @ {camp.venue}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase text-slate-400">Location</span>
                      <span>{camp.locality}, {camp.city}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase text-slate-400">Capacity</span>
                      <span>{camp.capacity} seats</span>
                    </div>
                    <div>
                      <span className="block text-[10px] font-extrabold uppercase text-slate-400">Services</span>
                      <span className="truncate block">{camp.services}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 2: NGO VERIFICATIONS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'ngos' && (
        <div className="space-y-4">
          <h2 className="text-xl font-black text-slate-900">NGO Partner Credential Verification</h2>

          {loadingNgos ? (
            <div className="text-center py-16">
              <div className="w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : ngos.length === 0 ? (
            <p className="text-center py-8 text-xs text-slate-400 font-bold">No NGOs registered yet.</p>
          ) : (
            <div className="space-y-4">
              {ngos.map((ngo) => (
                <div key={ngo.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                            ngo.verification_status === 'VERIFIED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : ngo.verification_status === 'PENDING_VERIFICATION'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {ngo.verification_status.replace('_', ' ')}
                        </span>
                        <span className="text-xs font-mono text-slate-500">Reg: {ngo.registration_number}</span>
                      </div>
                      <h3 className="text-lg font-black text-slate-900">{ngo.organization_name}</h3>
                      <p className="text-xs text-slate-600">Contact: {ngo.contact_person} ({ngo.email}, {ngo.mobile})</p>
                      <p className="text-xs text-slate-500">Address: {ngo.address}, {ngo.city}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      {ngo.verification_status !== 'VERIFIED' && (
                        <button
                          onClick={() => handleVerifyNGO(ngo.id, 'VERIFIED')}
                          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold"
                        >
                          Verify & Authorize
                        </button>
                      )}
                      {ngo.verification_status !== 'REJECTED' && (
                        <button
                          onClick={() => handleVerifyNGO(ngo.id, 'REJECTED')}
                          className="px-4 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  </div>

                  {ngo.documents && (
                    <div className="text-xs border-t border-slate-100 pt-2 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-slate-400" />
                      <a
                        href={ngo.documents}
                        target="_blank"
                        rel="noreferrer"
                        className="text-teal-700 font-bold hover:underline flex items-center gap-1"
                      >
                        <span>View Submitted Verification Document</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 3: GOVT VERIFICATIONS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'govts' && (
        <div className="space-y-4">
          <h2 className="text-xl font-black text-slate-900">Government Department Accounts</h2>

          {loadingGovts ? (
            <div className="text-center py-16">
              <div className="w-8 h-8 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto" />
            </div>
          ) : govts.length === 0 ? (
            <p className="text-center py-8 text-xs text-slate-400 font-bold">No Government requests registered.</p>
          ) : (
            <div className="space-y-4">
              {govts.map((gov) => (
                <div key={gov.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                            gov.verification_status === 'VERIFIED'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {gov.verification_status.replace('_', ' ')}
                        </span>
                        <span className="text-xs text-slate-500 font-bold">Jurisdiction: {gov.jurisdiction}</span>
                      </div>
                      <h3 className="text-lg font-black text-slate-900">{gov.organization_name}</h3>
                      <p className="text-xs text-slate-600">{gov.department} — {gov.contact_person} ({gov.official_email})</p>
                    </div>

                    <div className="flex items-center gap-2">
                      {gov.verification_status !== 'VERIFIED' && (
                        <button
                          onClick={() => handleVerifyGovt(gov.id, 'VERIFIED')}
                          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold"
                        >
                          Verify Department
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 4: USERS & ROLES */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'users' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-black text-slate-900">User Account Directory ({users.length})</h2>
            <div className="flex gap-2">
              <select
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                className="bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800"
              >
                <option value="all">All Roles</option>
                <option value="USER">Citizen</option>
                <option value="SENIOR_CITIZEN">Senior Citizen</option>
                <option value="NGO">NGO Partner</option>
                <option value="GOVERNMENT">Government</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase text-slate-500">
                  <th className="py-2.5 px-3">Name</th>
                  <th className="py-2.5 px-3">Email</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3">Location</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-700">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 px-3 font-bold text-slate-900">{u.name}</td>
                    <td className="py-3 px-3">{u.email}</td>
                    <td className="py-3 px-3">
                      <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded font-black text-[10px]">
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 px-3">{u.locality || u.city}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-md ${
                          u.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {u.status || 'ACTIVE'}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      {u.role !== 'ADMIN' && (
                        <button
                          onClick={() => handleToggleUserStatus(u.id, u.status || 'ACTIVE')}
                          className="text-[11px] font-bold text-slate-600 hover:text-rose-700 underline"
                        >
                          {u.status === 'SUSPENDED' ? 'Reactivate' : 'Suspend'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ------------------------------------------------------------- */}
      {/* TAB 5: AUDIT LOGS */}
      {/* ------------------------------------------------------------- */}
      {activeTab === 'audit' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-black text-slate-900">Platform Security & Activity Audit Trail</h2>
            <button onClick={fetchAuditLogs} className="text-xs font-bold text-amber-800 hover:underline flex items-center gap-1">
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Logs
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase text-slate-500">
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">User / Actor</th>
                  <th className="py-2.5 px-3">Role</th>
                  <th className="py-2.5 px-3">Action</th>
                  <th className="py-2.5 px-3">Target Entity</th>
                  <th className="py-2.5 px-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px] text-slate-700">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 text-slate-400">{log.created_at?.slice(0, 19)}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{log.user_email || 'System'}</td>
                    <td className="py-2.5 px-3 text-slate-600">{log.role}</td>
                    <td className="py-2.5 px-3 font-bold text-amber-900">{log.action}</td>
                    <td className="py-2.5 px-3 text-slate-500">{log.entity_type} #{log.entity_id || '-'}</td>
                    <td className="py-2.5 px-3 text-slate-600 font-sans text-xs">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* REJECTION REASON MODAL */}
      {rejectionModalCamp && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <h3 className="text-lg font-black text-slate-900">Reject Camp Listing</h3>
            <p className="text-xs text-slate-500">
              Provide specific feedback to "{rejectionModalCamp.title}" organizer explaining why revision is needed:
            </p>
            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Please clarify exact clinic address or adjust timing conflict with another camp in Bhayandar West."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 text-xs font-semibold text-slate-800"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setRejectionModalCamp(null)}
                className="flex-1 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={() => handleModerateCamp(rejectionModalCamp.id, 'REJECTED', rejectionReason)}
                className="flex-1 py-2.5 bg-rose-700 text-white rounded-xl text-xs font-bold"
              >
                Confirm Rejection
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
