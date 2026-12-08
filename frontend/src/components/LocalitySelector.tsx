import React from 'react';
import { MapPin } from 'lucide-react';

export const MiraBhayandarLocalities = [
  'All Mira-Bhayandar',
  'Mira Road East',
  'Mira Road West',
  'Bhayandar East',
  'Bhayandar West',
  'Kashimira',
  'Uttan Coastal Village',
  'Penkarpada',
  'Sheetal Nagar',
  'Naya Nagar',
];

interface LocalitySelectorProps {
  value: string;
  onChange: (locality: string) => void;
  showAllOption?: boolean;
}

export const LocalitySelector: React.FC<LocalitySelectorProps> = ({
  value,
  onChange,
  showAllOption = true,
}) => {
  const options = showAllOption
    ? MiraBhayandarLocalities
    : MiraBhayandarLocalities.filter((loc) => loc !== 'All Mira-Bhayandar');

  return (
    <div className="relative inline-block w-full">
      <MapPin className="w-4 h-4 text-teal-600 absolute left-3 top-3 pointer-events-none" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-slate-50 border border-slate-300 rounded-xl pl-9 pr-4 py-2.5 text-xs sm:text-sm font-bold text-teal-950 outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
        aria-label="Select Mira-Bhayandar Locality"
      >
        {options.map((loc) => (
          <option key={loc} value={loc} className="text-slate-800">
            {loc}
          </option>
        ))}
      </select>
    </div>
  );
};
