export type Language = 'en' | 'mr' | 'hi' | 'gu';

export type AlertSeverity = 'normal' | 'important' | 'urgent';

export type AlertCategory = 'disease' | 'vaccination' | 'monsoon' | 'public_health';

export interface Alert {
  id: string;
  title: Record<Language, string>;
  category: AlertCategory;
  severity: AlertSeverity;
  description: Record<Language, string>;
  prevention: Record<Language, string[]>;
  date: string;
  location: string;
  source: string;
  lastUpdated: string;
}

export type CampCategory = 'vaccination' | 'general' | 'women' | 'senior' | 'awareness';

export interface Camp {
  id: string;
  name: Record<Language, string>;
  category: CampCategory;
  date: string;
  time: string;
  location: string;
  services: Record<Language, string[]>;
  organizer: string;
  availability: string;
  description: Record<Language, string>;
  whoCanAttend: Record<Language, string>;
  requiredDocs: Record<Language, string[]>;
  contactPhone: string;
  isToday?: boolean;
  isTomorrow?: boolean;
  isThisWeek?: boolean;
}

export interface HealthTopic {
  id: string;
  title: Record<Language, string>;
  icon: string;
  category: string;
  description: Record<Language, string>;
  symptoms: Record<Language, string[]>;
  prevention: Record<Language, string[]>;
  actions: Record<Language, string[]>;
  whenToSeekHelp: Record<Language, string[]>;
  warning: Record<Language, string>;
}

export interface NotificationItem {
  id: string;
  title: Record<Language, string>;
  message: Record<Language, string>;
  date: string;
  read: boolean;
  type: 'alert' | 'camp' | 'vaccination' | 'general';
  link?: string;
}

export interface CampRegistration {
  registrationId: string;
  campId: string;
  campName: string;
  fullName: string;
  age: number;
  mobileNumber: string;
  preferredLanguage: Language;
  registeredAt: string;
  status: 'confirmed' | 'cancelled';
  location: string;
  campDate: string;
}

export interface EmergencyContact {
  id: string;
  title: Record<Language, string>;
  number: string;
  description: Record<Language, string>;
  icon: string;
  badge?: Record<Language, string>;
}

export interface HealthcareService {
  id: string;
  name: string;
  type: 'govt_center' | 'hospital' | 'clinic' | 'pharmacy' | 'diagnostic';
  typeLabel: Record<Language, string>;
  address: string;
  services: Record<Language, string[]>;
  contact: string;
  mapsUrl: string;
}
