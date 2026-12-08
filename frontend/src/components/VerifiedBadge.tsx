import React from 'react';
import { ShieldCheck, CheckCircle2, Award, AlertCircle } from 'lucide-react';

interface VerifiedBadgeProps {
  status: 'VERIFIED_GOVT' | 'VERIFIED_NGO' | 'ADMIN_VERIFIED' | 'PENDING' | 'NONE';
  sourceText?: string;
}

export const VerifiedBadge: React.FC<VerifiedBadgeProps> = ({
  status,
  sourceText = '',
}) => {
  if (status === 'NONE' || !status) {
    return (
      <div className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-600 text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-200">
        <AlertCircle className="w-3.5 h-3.5 text-slate-400" />
        <span>No verified update is currently available.</span>
      </div>
    );
  }

  if (status === 'VERIFIED_GOVT') {
    return (
      <div className="inline-flex items-center gap-1.5 bg-teal-100 text-teal-950 font-black text-xs px-3 py-1 rounded-full border border-teal-300 shadow-xs">
        <ShieldCheck className="w-4 h-4 text-teal-700" />
        <span>Verified Government Source</span>
        {sourceText && <span className="text-teal-800 font-semibold">• {sourceText}</span>}
      </div>
    );
  }

  if (status === 'VERIFIED_NGO') {
    return (
      <div className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-950 font-black text-xs px-3 py-1 rounded-full border border-emerald-300 shadow-xs">
        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
        <span>Verified NGO</span>
        {sourceText && <span className="text-emerald-800 font-semibold">• {sourceText}</span>}
      </div>
    );
  }

  if (status === 'ADMIN_VERIFIED') {
    return (
      <div className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-950 font-black text-xs px-3 py-1 rounded-full border border-amber-300 shadow-xs">
        <Award className="w-4 h-4 text-amber-700" />
        <span>Admin Verified</span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 text-xs font-bold px-2.5 py-1 rounded-full border border-slate-200">
      <span>Pending Verification</span>
    </div>
  );
};
