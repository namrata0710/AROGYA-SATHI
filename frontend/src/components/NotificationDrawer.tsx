import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useApp } from '../context/AppContext';
import { X, CheckCheck, Bell, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface NotificationDrawerProps {
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ onClose }) => {
  const { language, t } = useLanguage();
  const { notifications, markNotificationRead, markAllNotificationsRead, unreadNotificationCount } =
    useApp();
  const navigate = useNavigate();

  const handleNotificationClick = (link?: string, id?: string) => {
    if (id) markNotificationRead(id);
    if (link) {
      navigate(link);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs animate-fadeIn">
      <div className="w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
        {/* Drawer Header */}
        <div className="p-4 bg-teal-800 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-300" />
            <h2 className="font-bold text-lg">{t('notificationsTitle')}</h2>
            {unreadNotificationCount > 0 && (
              <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                {unreadNotificationCount} {t('unreadBadge')}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-teal-100 hover:bg-teal-700 hover:text-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Drawer Toolbar */}
        {notifications.length > 0 && (
          <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
            <span className="text-slate-600 font-medium">
              Showing {notifications.length} announcements
            </span>
            <button
              onClick={markAllNotificationsRead}
              className="text-teal-700 hover:text-teal-900 font-bold flex items-center gap-1 hover:underline"
            >
              <CheckCheck className="w-4 h-4" /> {t('markAllRead')}
            </button>
          </div>
        )}

        {/* Notifications List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Bell className="w-12 h-12 text-slate-300 mx-auto mb-2 stroke-[1.5]" />
              <p className="font-semibold">{t('noNotifications')}</p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                onClick={() => handleNotificationClick(notif.link, notif.id)}
                className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                  notif.read
                    ? 'bg-white border-slate-200 text-slate-700 hover:border-teal-300'
                    : 'bg-teal-50/70 border-teal-300 text-teal-950 font-medium shadow-xs hover:bg-teal-100/60'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="font-bold text-sm text-teal-900">
                    {notif.title[language] || notif.title.en}
                  </span>
                  {!notif.read && (
                    <span className="w-2.5 h-2.5 rounded-full bg-teal-600 shrink-0 mt-1" />
                  )}
                </div>
                <p className="text-xs text-slate-600 leading-relaxed mb-2">
                  {notif.message[language] || notif.message.en}
                </p>
                <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium pt-1 border-t border-slate-100">
                  <span>{notif.date}</span>
                  {notif.link && (
                    <span className="text-teal-700 font-bold flex items-center gap-0.5">
                      View details <ArrowRight className="w-3 h-3" />
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
