import React, { createContext, useContext, useState, useEffect } from 'react';
import type { CampRegistration, NotificationItem, Language } from '../types';
import { mockNotifications } from '../data/mockData';

interface AppContextType {
  // Saved Alerts
  savedAlertIds: string[];
  toggleSaveAlert: (alertId: string) => void;
  isAlertSaved: (alertId: string) => boolean;

  // Camp Registrations
  registrations: CampRegistration[];
  addRegistration: (
    data: {
      campId: string;
      campName: string;
      fullName: string;
      age: number;
      mobileNumber: string;
      preferredLanguage: Language;
      location: string;
      campDate: string;
    }
  ) => CampRegistration;
  cancelRegistration: (registrationId: string) => void;

  // Notifications
  notifications: NotificationItem[];
  unreadNotificationCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Saved Alerts State
  const [savedAlertIds, setSavedAlertIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('arogy_sathi_saved_alerts');
    return saved ? JSON.parse(saved) : [];
  });

  // Registrations State
  const [registrations, setRegistrations] = useState<CampRegistration[]>(() => {
    const saved = localStorage.getItem('arogy_sathi_registrations');
    return saved ? JSON.parse(saved) : [];
  });

  // Notifications State
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('arogy_sathi_notifications');
    return saved ? JSON.parse(saved) : mockNotifications;
  });

  // Save alerts to localStorage
  useEffect(() => {
    localStorage.setItem('arogy_sathi_saved_alerts', JSON.stringify(savedAlertIds));
  }, [savedAlertIds]);

  // Save registrations to localStorage
  useEffect(() => {
    localStorage.setItem('arogy_sathi_registrations', JSON.stringify(registrations));
  }, [registrations]);

  // Save notifications to localStorage
  useEffect(() => {
    localStorage.setItem('arogy_sathi_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const toggleSaveAlert = (alertId: string) => {
    setSavedAlertIds((prev) =>
      prev.includes(alertId) ? prev.filter((id) => id !== alertId) : [...prev, alertId]
    );
  };

  const isAlertSaved = (alertId: string): boolean => {
    return savedAlertIds.includes(alertId);
  };

  const addRegistration = (data: {
    campId: string;
    campName: string;
    fullName: string;
    age: number;
    mobileNumber: string;
    preferredLanguage: Language;
    location: string;
    campDate: string;
  }): CampRegistration => {
    const randomSuffix = Math.floor(100 + Math.random() * 900);
    const newReg: CampRegistration = {
      registrationId: `AS-2026-${randomSuffix}`,
      campId: data.campId,
      campName: data.campName,
      fullName: data.fullName,
      age: data.age,
      mobileNumber: data.mobileNumber,
      preferredLanguage: data.preferredLanguage,
      registeredAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      status: 'confirmed',
      location: data.location,
      campDate: data.campDate,
    };

    setRegistrations((prev) => [newReg, ...prev]);
    return newReg;
  };

  const cancelRegistration = (registrationId: string) => {
    setRegistrations((prev) =>
      prev.map((reg) =>
        reg.registrationId === registrationId ? { ...reg, status: 'cancelled' as const } : reg
      )
    );
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const unreadNotificationCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        savedAlertIds,
        toggleSaveAlert,
        isAlertSaved,
        registrations,
        addRegistration,
        cancelRegistration,
        notifications,
        unreadNotificationCount,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
