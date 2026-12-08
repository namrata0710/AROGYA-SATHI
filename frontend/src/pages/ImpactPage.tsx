import React, { useState, useEffect } from 'react';
import { BarChart3, ShieldCheck, CheckCircle2, Info } from 'lucide-react';

interface ImpactStats {
  totalUsers: number;
  seniorUsers: number;
  publishedCamps: number;
  totalRegistrations: number;
  totalAttendees: number;
  verifiedNGOs: number;
  verifiedGovt: number;
}

export const ImpactPage: React.FC = () => {
  const [stats, setStats] = useState<ImpactStats | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchImpact() {
      try {
        const res = await fetch('/api/impact');
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) {
        console.warn('Failed to fetch impact analytics:', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchImpact();
  }, []);

  const hasData =
    stats &&
    (stats.totalUsers > 0 ||
      stats.publishedCamps > 0 ||
      stats.totalRegistrations > 0 ||
      stats.verifiedNGOs > 0);

  return (
    <div className="container mx-auto px-4 max-w-6xl space-y-8 py-8">
      {/* Header */}
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <div className="w-16 h-16 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center mx-auto shadow-inner">
          <BarChart3 className="w-8 h-8" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-teal-950">Community Impact Dashboard</h1>
        <p className="text-sm text-slate-600 font-medium leading-relaxed">
          Real-time transparent database metrics showing healthcare reach and participation across Mira-Bhayandar.
        </p>
      </div>

      {isLoading ? (
        <div className="text-center py-16 text-slate-500 font-bold">Calculating platform statistics...</div>
      ) : !hasData ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3 shadow-soft max-w-xl mx-auto">
          <Info className="w-12 h-12 text-slate-300 mx-auto stroke-[1.5]" />
          <h3 className="text-xl font-black text-slate-800">Data Will Appear as Platform Grows</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Arogy Sathi enforces real database integrity. Once registered users, verified NGOs, and camps record activity, verified statistics will update automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-teal-200 shadow-soft space-y-2">
              <span className="text-xs font-extrabold text-teal-800 uppercase tracking-wider">
                Total Registered Users
              </span>
              <div className="text-4xl font-black text-teal-950">{stats?.totalUsers || 0}</div>
              <p className="text-xs text-slate-500 font-medium">
                Seniors: <strong className="text-teal-800">{stats?.seniorUsers || 0}</strong>
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-emerald-200 shadow-soft space-y-2">
              <span className="text-xs font-extrabold text-emerald-800 uppercase tracking-wider">
                Published Health Camps
              </span>
              <div className="text-4xl font-black text-emerald-950">{stats?.publishedCamps || 0}</div>
              <p className="text-xs text-slate-500 font-medium">Mira-Bhayandar Wards</p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-amber-200 shadow-soft space-y-2">
              <span className="text-xs font-extrabold text-amber-800 uppercase tracking-wider">
                Total Camp Registrations
              </span>
              <div className="text-4xl font-black text-amber-950">{stats?.totalRegistrations || 0}</div>
              <p className="text-xs text-slate-500 font-medium">Citizens Enrolled</p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-rose-200 shadow-soft space-y-2">
              <span className="text-xs font-extrabold text-rose-800 uppercase tracking-wider">
                Verified Attendees
              </span>
              <div className="text-4xl font-black text-rose-950">{stats?.totalAttendees || 0}</div>
              <p className="text-xs text-slate-500 font-medium">QR Scanned Check-ins</p>
            </div>
          </div>

          {/* Partner Breakdown */}
          <div className="bg-slate-50 p-6 sm:p-8 rounded-3xl border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <h3 className="font-extrabold text-lg text-slate-900">Verified NGO Partners</h3>
              </div>
              <div className="text-3xl font-black text-emerald-900">{stats?.verifiedNGOs || 0}</div>
              <p className="text-xs text-slate-500">Approved non-profit health organizations</p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 space-y-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-teal-600" />
                <h3 className="font-extrabold text-lg text-slate-900">Government Organizations</h3>
              </div>
              <div className="text-3xl font-black text-teal-900">{stats?.verifiedGovt || 0}</div>
              <p className="text-xs text-slate-500">Municipal & state health authorities</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
