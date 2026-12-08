import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  LogIn,
  UserPlus,
  KeyRound,
  Lock,
  Mail,
  AlertCircle,
  CheckCircle2,
  Phone,
  Building2,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  User,
} from 'lucide-react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';

// -------------------------------------------------------------
// 0. COMMON AUTHENTICATION PORTAL HUB (4 Options)
// -------------------------------------------------------------
export const AuthPortalHub: React.FC = () => {
  const { t } = useLanguage();

  const portals = [
    {
      id: 'USER',
      title: t('roleCitizenTitle'),
      desc: t('roleCitizenDesc'),
      icon: User,
      loginPath: '/login?role=USER',
      registerPath: '/signup',
      theme: 'teal',
      badge: 'Public Access',
      bgGrad: 'from-teal-500/10 to-teal-50',
      border: 'border-teal-200 hover:border-teal-500',
      btnColor: 'bg-teal-700 hover:bg-teal-800 text-white',
    },
    {
      id: 'NGO',
      title: t('roleNGOTitle'),
      desc: t('roleNGODesc'),
      icon: Building2,
      loginPath: '/ngo/login',
      registerPath: '/ngo/register',
      theme: 'emerald',
      badge: 'Organization Partner',
      bgGrad: 'from-emerald-500/10 to-emerald-50',
      border: 'border-emerald-200 hover:border-emerald-500',
      btnColor: 'bg-emerald-700 hover:bg-emerald-800 text-white',
    },
    {
      id: 'GOVERNMENT',
      title: t('roleGovtTitle'),
      desc: t('roleGovtDesc'),
      icon: ShieldCheck,
      loginPath: '/government/login',
      registerPath: '/government/login?mode=register',
      theme: 'sky',
      badge: 'Municipal & State',
      bgGrad: 'from-sky-500/10 to-sky-50',
      border: 'border-sky-200 hover:border-sky-500',
      btnColor: 'bg-sky-800 hover:bg-sky-900 text-white',
    },
    {
      id: 'ADMIN',
      title: t('roleAdminTitle'),
      desc: t('roleAdminDesc'),
      icon: ShieldAlert,
      loginPath: '/admin/login',
      registerPath: null,
      theme: 'amber',
      badge: 'Restricted Access',
      bgGrad: 'from-amber-500/10 to-amber-50',
      border: 'border-amber-200 hover:border-amber-500',
      btnColor: 'bg-amber-700 hover:bg-amber-800 text-white',
    },
  ];

  return (
    <div className="container mx-auto px-4 max-w-5xl py-12 space-y-8">
      <div className="text-center space-y-3 max-w-2xl mx-auto">
        <span className="bg-teal-100 text-teal-800 font-extrabold px-3 py-1 rounded-full text-xs uppercase tracking-wider">
          Arogya Sathi Access Portals
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-teal-950 tracking-tight">
          {t('portalSelectTitle')}
        </h1>
        <p className="text-sm sm:text-base text-slate-600 font-medium">
          {t('portalSelectSub')}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {portals.map((portal) => {
          const IconComponent = portal.icon;
          return (
            <div
              key={portal.id}
              className={`p-6 sm:p-8 rounded-3xl bg-gradient-to-br ${portal.bgGrad} bg-white border-2 ${portal.border} shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6`}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-slate-200/80 flex items-center justify-center text-teal-800">
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <span className="text-[11px] font-bold px-2.5 py-1 bg-white/80 rounded-full border border-slate-200 text-slate-700">
                    {portal.badge}
                  </span>
                </div>
                <div>
                  <h2 className="text-xl font-black text-slate-900">{portal.title}</h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{portal.desc}</p>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <Link
                  to={portal.loginPath}
                  className={`w-full ${portal.btnColor} font-bold py-3 px-4 rounded-xl text-center text-sm shadow-sm flex items-center justify-center gap-2 transition-transform active:scale-95`}
                >
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                {portal.registerPath && (
                  <Link
                    to={portal.registerPath}
                    className="block text-center text-xs font-bold text-slate-600 hover:text-teal-900 py-1"
                  >
                    New user? <span className="underline">Register here</span>
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 1. CITIZEN / COMMON LOGIN PAGE
// -------------------------------------------------------------
export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const roleParam = searchParams.get('role') || 'USER';
  const [selectedRole, setSelectedRole] = useState<string>(roleParam);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const user = await login(email, password, selectedRole !== 'USER' ? selectedRole : undefined);
      // Redirect to specific role dashboard
      if (user.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (user.role === 'NGO') {
        navigate('/ngo/dashboard');
      } else if (user.role === 'GOVERNMENT') {
        navigate('/government/dashboard');
      } else {
        navigate('/user/dashboard');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 max-w-md py-10 space-y-6">
      {/* Role Selection Tabs */}
      <div className="bg-slate-100 p-1.5 rounded-2xl flex text-xs font-bold text-slate-600">
        <button
          type="button"
          onClick={() => setSelectedRole('USER')}
          className={`flex-1 py-2 rounded-xl transition-all ${
            selectedRole === 'USER' ? 'bg-white text-teal-900 shadow-sm' : 'hover:text-slate-900'
          }`}
        >
          Citizen
        </button>
        <button
          type="button"
          onClick={() => setSelectedRole('NGO')}
          className={`flex-1 py-2 rounded-xl transition-all ${
            selectedRole === 'NGO' ? 'bg-white text-teal-900 shadow-sm' : 'hover:text-slate-900'
          }`}
        >
          NGO
        </button>
        <button
          type="button"
          onClick={() => setSelectedRole('GOVERNMENT')}
          className={`flex-1 py-2 rounded-xl transition-all ${
            selectedRole === 'GOVERNMENT' ? 'bg-white text-teal-900 shadow-sm' : 'hover:text-slate-900'
          }`}
        >
          Govt
        </button>
        <button
          type="button"
          onClick={() => setSelectedRole('ADMIN')}
          className={`flex-1 py-2 rounded-xl transition-all ${
            selectedRole === 'ADMIN' ? 'bg-white text-teal-900 shadow-sm' : 'hover:text-slate-900'
          }`}
        >
          Admin
        </button>
      </div>

      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-soft space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-teal-100 text-teal-800 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <LogIn className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-teal-950">
            {selectedRole === 'NGO'
              ? 'NGO Partner Login'
              : selectedRole === 'GOVERNMENT'
              ? 'Government Portal Login'
              : selectedRole === 'ADMIN'
              ? 'System Administrator'
              : 'Citizen Sign In'}
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            {selectedRole === 'USER'
              ? 'Access your registered healthcare camps, appointments, and notifications'
              : 'Sign in to access your administrative dashboard'}
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-teal-950 uppercase tracking-wide">
              {selectedRole === 'GOVERNMENT' ? 'Official Email Address' : 'Email Address'}
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-teal-950 uppercase tracking-wide">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-bold pt-1">
            <Link to="/forgot-password" className="text-teal-700 hover:underline">
              {t('forgotPasswordBtn')}
            </Link>
            {selectedRole === 'USER' && (
              <Link to="/signup" className="text-teal-700 hover:underline">
                Create Citizen Account
              </Link>
            )}
            {selectedRole === 'NGO' && (
              <Link to="/ngo/register" className="text-emerald-700 hover:underline">
                Register New NGO
              </Link>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-teal-700 hover:bg-teal-800 text-white font-black py-3 rounded-xl shadow-md transition-all text-sm disabled:opacity-50 active:scale-98"
          >
            {isSubmitting ? 'Verifying Credentials...' : 'Sign In'}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 text-center">
          <Link to="/auth-portal" className="text-xs font-bold text-slate-500 hover:text-teal-800">
            ← Switch to All Portals Overview
          </Link>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 2. CITIZEN REGISTRATION PAGE
// -------------------------------------------------------------
export const SignupPage: React.FC = () => {
  const { signup } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [city, setCity] = useState('Mira-Bhayandar');
  const [state, setState] = useState('Maharashtra');
  const [locality, setLocality] = useState('Mira Road');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Female');

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    // Frontend validations
    if (!name.trim()) {
      setErrorMsg('Full name is required.');
      setIsSubmitting(false);
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      setIsSubmitting(false);
      return;
    }
    if (mobile && mobile.trim().length !== 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      setIsSubmitting(false);
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      setIsSubmitting(false);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match. Please verify your confirm password.');
      setIsSubmitting(false);
      return;
    }

    try {
      await signup({
        name,
        email,
        password,
        confirmPassword,
        mobile,
        city,
        state,
        locality,
        age,
        gender,
      });
      navigate('/user/dashboard');
    } catch (err: any) {
      setErrorMsg(err.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 max-w-xl py-10">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-soft space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-teal-100 text-teal-800 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
            <UserPlus className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-teal-950">Citizen Registration</h1>
          <p className="text-xs text-slate-500 font-medium">
            Create your account to book health camps and receive local medical advisories
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-teal-950 uppercase tracking-wide">
              {t('fullNameLabel')} *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Namrata Sharma"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-teal-950 uppercase tracking-wide">Email Address *</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-teal-950 uppercase tracking-wide">Mobile Number</label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="tel"
                  maxLength={10}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit mobile"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-teal-950 uppercase tracking-wide">Password *</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-teal-950 uppercase tracking-wide">Confirm Password *</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-teal-950 uppercase tracking-wide">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Mira-Bhayandar"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-teal-950 uppercase tracking-wide">State</label>
              <input
                type="text"
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="Maharashtra"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-teal-950 uppercase tracking-wide">Locality</label>
              <input
                type="text"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                placeholder="e.g. Mira Road"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-teal-950 uppercase tracking-wide">Age</label>
              <input
                type="number"
                min="1"
                max="120"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="e.g. 28"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-teal-950 uppercase tracking-wide">Gender</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
              >
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-teal-700 hover:bg-teal-800 text-white font-black py-3 rounded-xl shadow-md transition-all text-sm disabled:opacity-50 active:scale-98"
          >
            {isSubmitting ? 'Registering Account...' : 'Create Account'}
          </button>
        </form>

        <div className="pt-2 text-center text-xs text-slate-600 font-semibold">
          Already registered?{' '}
          <Link to="/login" className="text-teal-800 font-bold hover:underline">
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 3. FORGOT PASSWORD & RESET PAGE
// -------------------------------------------------------------
export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [stage, setStage] = useState<'request' | 'reset'>('request');
  const [generatedCode, setGeneratedCode] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);
    setMessage(null);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to request reset code.');

      setMessage(data.message);
      if (data.resetCode) {
        setGeneratedCode(data.resetCode);
        setResetCode(data.resetCode);
      }
      setStage('reset');
    } catch (err: any) {
      setErrorMsg(err.message || 'Request failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, resetCode, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Password reset failed.');

      setMessage('Password successfully reset! You can now log in.');
      setStage('request');
      setEmail('');
      setResetCode('');
      setNewPassword('');
    } catch (err: any) {
      setErrorMsg(err.message || 'Password reset failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 max-w-md py-12">
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-soft space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 bg-amber-100 text-amber-800 rounded-2xl flex items-center justify-center mx-auto">
            <KeyRound className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">Reset Account Password</h1>
          <p className="text-xs text-slate-500 font-medium">
            Enter your email to receive a password reset token
          </p>
        </div>

        {errorMsg && (
          <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {message && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {generatedCode && (
          <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs space-y-1">
            <p className="font-bold text-amber-900">Your Verification Reset Code:</p>
            <p className="text-lg font-mono font-black text-amber-950 tracking-wider bg-white p-2 rounded-lg border border-amber-200 text-center">
              {generatedCode}
            </p>
          </div>
        )}

        {stage === 'request' ? (
          <form onSubmit={handleRequestCode} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-amber-700 hover:bg-amber-800 text-white font-black py-3 rounded-xl shadow-md transition-all text-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Sending Request...' : 'Send Reset Code'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">Reset Code</label>
              <input
                type="text"
                required
                value={resetCode}
                onChange={(e) => setResetCode(e.target.value)}
                placeholder="Enter 8-character code"
                className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-extrabold text-slate-800 uppercase">New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 8 characters"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-amber-700 hover:bg-amber-800 text-white font-black py-3 rounded-xl shadow-md transition-all text-sm disabled:opacity-50"
            >
              {isSubmitting ? 'Updating...' : 'Set New Password'}
            </button>
          </form>
        )}

        <div className="pt-2 text-center text-xs text-slate-500 font-semibold">
          Remember your password?{' '}
          <Link to="/login" className="text-teal-800 font-bold hover:underline">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

// -------------------------------------------------------------
// 4. USER PROFILE & PREFERENCES PAGE
// -------------------------------------------------------------
export const ProfilePage: React.FC = () => {
  const { user, updateProfile, logout } = useAuth();
  const { language } = useLanguage();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [locality, setLocality] = useState(user?.locality || 'Mira Road');
  const [city, setCity] = useState(user?.city || 'Mira-Bhayandar');
  const [state, setState] = useState(user?.state || 'Maharashtra');
  const [age, setAge] = useState(user?.age ? String(user.age) : '');
  const [gender, setGender] = useState(user?.gender || 'Female');

  const [message, setMessage] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (!user) {
    return (
      <div className="container mx-auto px-4 max-w-md py-16 text-center space-y-4">
        <h2 className="text-xl font-black text-slate-800">Please log in to view your profile</h2>
        <Link to="/login" className="inline-block bg-teal-700 text-white px-6 py-2.5 rounded-xl font-bold text-sm">
          Sign In
        </Link>
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg(null);
    setMessage(null);

    try {
      await updateProfile({
        name,
        mobile,
        language,
        locality,
        city,
        state,
        age,
        gender,
      });
      setMessage('Profile updated successfully!');
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to update profile.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="container mx-auto px-4 max-w-2xl py-10 space-y-8">
      {/* Profile Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-teal-600 text-white flex items-center justify-center font-black text-2xl shadow-md">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-black text-slate-900">{user.name}</h1>
              <span className="text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-800 border border-teal-200">
                {user.role}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">{user.email}</p>
          </div>
        </div>

        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="px-4 py-2 bg-slate-100 hover:bg-rose-50 text-slate-700 hover:text-rose-700 rounded-xl text-xs font-bold transition-colors"
        >
          Sign Out
        </button>
      </div>

      {message && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs font-bold flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Edit Form */}
      <form onSubmit={handleSave} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <h2 className="text-lg font-black text-slate-900 border-b border-slate-100 pb-3">Personal Details</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-slate-800 uppercase">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-slate-800 uppercase">Mobile Number</label>
            <input
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-slate-800 uppercase">City</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-slate-800 uppercase">State</label>
            <input
              type="text"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-slate-800 uppercase">Locality</label>
            <input
              type="text"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-slate-800 uppercase">Age</label>
            <input
              type="number"
              value={age}
              onChange={(e) => setAge(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-slate-800 uppercase">Gender</label>
            <select
              value={gender}
              onChange={(e) => setGender(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-800 outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={isSaving}
          className="w-full bg-teal-700 hover:bg-teal-800 text-white font-black py-3 rounded-xl shadow-md transition-all text-sm disabled:opacity-50"
        >
          {isSaving ? 'Saving Changes...' : 'Save Profile Changes'}
        </button>
      </form>
    </div>
  );
};
