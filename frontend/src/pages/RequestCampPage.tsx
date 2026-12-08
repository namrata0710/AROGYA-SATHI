import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { LocalitySelector } from '../components/LocalitySelector';
import { HeartHandshake, CheckCircle2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const RequestCampPage: React.FC = () => {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [locality, setLocality] = useState('Mira Road East');
  const [campType, setCampType] = useState('General Health Check-up');
  const [expectedPeople, setExpectedPeople] = useState('50');
  const [preferredDate, setPreferredDate] = useState('');
  const [requirements, setRequirements] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      alert('Please log in to submit a health camp request.');
      navigate('/login');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/camp-requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          locality,
          campType,
          expectedPeople: parseInt(expectedPeople, 10) || 30,
          preferredDate,
          requirements,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(data.message);
      } else {
        setErrorMsg(data.error || 'Failed to submit camp request.');
      }
    } catch (err) {
      setErrorMsg('Network error submitting request.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 max-w-3xl space-y-8 py-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-16 h-16 bg-teal-100 text-teal-700 rounded-full flex items-center justify-center mx-auto shadow-inner">
          <HeartHandshake className="w-9 h-9" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-teal-950">Request a Health Camp</h1>
        <p className="text-sm text-slate-600 font-medium max-w-lg mx-auto">
          Need a health check-up camp in your ward or society? Submit a community request directly to verified NGOs and Government health authorities in Mira-Bhayandar.
        </p>
      </div>

      {successMsg ? (
        <div className="bg-white p-8 rounded-3xl border border-teal-200 shadow-soft text-center space-y-4">
          <CheckCircle2 className="w-16 h-16 text-teal-600 mx-auto animate-bounce" />
          <h2 className="text-2xl font-black text-teal-900">Request Submitted!</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
            Your community request for a <strong>{campType}</strong> in <strong>{locality}</strong> has been received with status <strong>SUBMITTED</strong>. Registered health organizers will review and convert it into an official event.
          </p>
          <button
            onClick={() => {
              setSuccessMsg(null);
              setRequirements('');
            }}
            className="bg-teal-700 hover:bg-teal-800 text-white font-extrabold px-6 py-2.5 rounded-xl shadow-xs text-sm"
          >
            Submit Another Request
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-soft space-y-5">
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Locality */}
          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-teal-900 uppercase">
              Select Locality / Ward *
            </label>
            <LocalitySelector value={locality} onChange={setLocality} showAllOption={false} />
          </div>

          {/* Camp Type */}
          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-teal-900 uppercase">
              Select Required Camp Type *
            </label>
            <select
              value={campType}
              onChange={(e) => setCampType(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="General Health Check-up">General Health Check-up & BP/Sugar</option>
              <option value="Senior Citizen Health Camp">Senior Citizen Eye & Health Checkup</option>
              <option value="Women's Health Camp">Women's Health & Anemia Screening</option>
              <option value="Eye Check-up">Eye Check-up & Free Specs Screening</option>
              <option value="Vaccination">Pulse Polio / Routine Child Vaccination</option>
              <option value="Awareness Camp">Disease Prevention & Awareness Camp</option>
              <option value="Other">Other Community Medical Service</option>
            </select>
          </div>

          {/* Expected People & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-teal-900 uppercase">
                Expected Participants *
              </label>
              <input
                type="number"
                value={expectedPeople}
                onChange={(e) => setExpectedPeople(e.target.value)}
                placeholder="e.g. 50"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-teal-900 uppercase">
                Preferred Date (Optional)
              </label>
              <input
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          {/* Requirements & Venue Details */}
          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-teal-900 uppercase">
              Specific Requirements or Suggested Venue
            </label>
            <textarea
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              rows={3}
              placeholder="e.g., Requesting eye checkup for 40 senior citizens at Sheetal Nagar Society Hall..."
              className="w-full bg-slate-50 border border-slate-300 rounded-xl p-3 py-2.5 text-sm font-medium text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-teal-700 hover:bg-teal-800 text-white font-black py-3.5 rounded-2xl shadow-md transition-colors text-base disabled:opacity-50"
          >
            {isSubmitting ? 'Submitting Request...' : 'Submit Camp Request'}
          </button>
        </form>
      )}
    </div>
  );
};
