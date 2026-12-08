import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { useSeniorMode } from '../context/SeniorModeContext';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import type { Language } from '../types';
import {
  Heart,
  Globe,
  Bell,
  Search,
  Menu,
  X,
  User,
  LogOut,
} from 'lucide-react';
import { NotificationDrawer } from './NotificationDrawer';
import { GlobalSearchModal } from './GlobalSearchModal';

export const Navbar: React.FC = () => {
  const { language, setLanguage, t } = useLanguage();
  const { isSeniorMode, toggleSeniorMode } = useSeniorMode();
  const { unreadNotificationCount } = useApp();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isNotifDrawerOpen, setIsNotifDrawerOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);

  const languagesList: { code: Language; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'mr', label: 'मराठी' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'gu', label: 'ગુજરાતી' },
  ];

  const navItems = [
    { path: '/', label: t('navHome') },
    { path: '/alerts', label: t('navAlerts') },
    { path: '/camps', label: t('navCamps') },
    { path: '/senior-citizens', label: '👵 Senior Care' },
    { path: '/womens-health', label: "👩 Women's Health" },
    { path: '/health-library', label: t('navLibrary') },
    { path: '/impact', label: '📊 Impact' },
    { path: '/help', label: t('navHelp') },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-teal-100 shadow-sm transition-all duration-200">
        {/* Top Announcement Bar */}
        <div className="bg-teal-800 text-white px-4 py-1 text-xs font-medium flex items-center justify-between">
          <div className="flex items-center gap-2 container mx-auto">
            <span className="bg-amber-400 text-teal-950 font-bold px-2 py-0.5 rounded text-[11px] uppercase tracking-wide">
              {t('miraBhayandarBadge')}
            </span>
            <span className="truncate">{t('tagline')}</span>
          </div>

          <div className="hidden sm:flex items-center gap-3 text-[11px] font-bold">
            <Link to="/auth-portal" className="text-amber-300 hover:text-white transition-colors">
              Portals Directory
            </Link>
            <span>•</span>
            <Link to="/ngo/login" className="hover:text-amber-300 transition-colors">
              NGO Portal
            </Link>
            <span>•</span>
            <Link to="/government/login" className="hover:text-amber-300 transition-colors">
              Govt Portal
            </Link>
            <span>•</span>
            <Link to="/admin/login" className="hover:text-amber-300 transition-colors">
              Admin
            </Link>
          </div>
        </div>

        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-2 sm:gap-4">
          {/* Logo & Tagline */}
          <Link to="/" className="flex items-center gap-3 group focus:outline-none">
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-teal-600 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
              <Heart className="w-6 h-6 fill-white stroke-teal-600 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl sm:text-2xl font-black tracking-tight text-teal-900 font-sans">
                  {t('brandName')}
                </span>
                <span className="hidden lg:inline-block bg-teal-100 text-teal-800 text-[10px] font-bold px-1.5 py-0.5 rounded border border-teal-300">
                  Mira-Bhayandar
                </span>
              </div>
              <p className="text-xs text-slate-500 hidden sm:block font-medium">
                {t('tagline')}
              </p>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden 2xl:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg font-semibold text-xs transition-colors ${
                    isActive
                      ? 'bg-teal-50 text-teal-800 border-b-2 border-teal-600'
                      : 'text-slate-700 hover:text-teal-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions Toolbar */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Global Search Button */}
            <button
              onClick={() => setIsSearchModalOpen(true)}
              className="p-2 sm:px-3 sm:py-2 text-slate-700 hover:bg-teal-50 hover:text-teal-700 rounded-lg flex items-center gap-2 border border-slate-200 transition-colors"
              title={t('globalSearchTitle')}
            >
              <Search className="w-4 h-4 text-teal-600" />
            </button>

            {/* Language Selector */}
            <div className="relative">
              <div className="flex items-center gap-1 bg-teal-50 text-teal-800 border border-teal-200 px-2 py-1.5 rounded-lg font-bold text-xs">
                <Globe className="w-3.5 h-3.5 text-teal-700" />
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as Language)}
                  className="bg-transparent font-bold cursor-pointer outline-none text-teal-900"
                >
                  {languagesList.map((lang) => (
                    <option key={lang.code} value={lang.code} className="text-slate-800">
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Senior Mode Button */}
            <button
              onClick={toggleSeniorMode}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border font-bold text-xs transition-all ${
                isSeniorMode
                  ? 'bg-amber-100 border-amber-400 text-amber-900'
                  : 'bg-slate-100 border-slate-300 text-slate-700'
              }`}
            >
              <span>👵</span>
              <span className="hidden md:inline">{t('seniorMode')}</span>
            </button>

            {/* Notification Bell */}
            <button
              onClick={() => setIsNotifDrawerOpen(!isNotifDrawerOpen)}
              className="relative p-2 text-slate-700 hover:bg-teal-50 rounded-lg border border-slate-200"
            >
              <Bell className="w-4 h-4 text-teal-700" />
              {unreadNotificationCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                  {unreadNotificationCount}
                </span>
              )}
            </button>

            {/* User Auth Portal Button */}
            {user ? (
              <div className="flex items-center gap-1">
                <button
                  onClick={() => {
                    if (user.role === 'ADMIN') navigate('/admin/dashboard');
                    else if (user.role === 'NGO') navigate('/ngo/dashboard');
                    else if (user.role === 'GOVERNMENT') navigate('/government/dashboard');
                    else navigate('/user/dashboard');
                  }}
                  className="bg-teal-700 hover:bg-teal-800 text-white font-bold text-xs px-3 py-2 rounded-lg flex items-center gap-1.5 shadow-xs"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="max-w-[80px] truncate">{user.name}</span>
                </button>
                <button
                  onClick={logout}
                  className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg"
                  title="Log Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-teal-600 hover:bg-teal-700 text-white font-black text-xs px-3.5 py-2 rounded-lg shadow-xs"
              >
                Log In
              </Link>
            )}

            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="2xl:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 border border-slate-200"
            >
              {isMobileMenuOpen ? <X className="w-5 h-5 text-teal-800" /> : <Menu className="w-5 h-5 text-teal-800" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="2xl:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-2 shadow-lg animate-fadeIn text-xs">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-xl font-bold transition-colors ${
                    isActive ? 'bg-teal-600 text-white' : 'text-slate-800 bg-slate-50 hover:bg-teal-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 font-bold">
              <Link to="/request-health-camp" onClick={() => setIsMobileMenuOpen(false)} className="bg-amber-50 text-amber-900 p-2.5 rounded-xl text-center border border-amber-200">
                + Request Camp
              </Link>
              <Link to="/my-registrations" onClick={() => setIsMobileMenuOpen(false)} className="bg-teal-50 text-teal-900 p-2.5 rounded-xl text-center border border-teal-200">
                My Registrations
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Notification Drawer Modal */}
      {isNotifDrawerOpen && <NotificationDrawer onClose={() => setIsNotifDrawerOpen(false)} />}

      {/* Global Search Modal */}
      {isSearchModalOpen && <GlobalSearchModal onClose={() => setIsSearchModalOpen(false)} />}
    </>
  );
};
