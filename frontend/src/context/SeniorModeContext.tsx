import React, { createContext, useContext, useState, useEffect } from 'react';

interface SeniorModeContextType {
  isSeniorMode: boolean;
  toggleSeniorMode: () => void;
  setSeniorMode: (active: boolean) => void;
}

const SeniorModeContext = createContext<SeniorModeContextType | undefined>(undefined);

export const SeniorModeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isSeniorMode, setIsSeniorMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('arogy_sathi_senior_mode');
    return saved === 'true';
  });

  const setSeniorMode = (active: boolean) => {
    setIsSeniorMode(active);
    localStorage.setItem('arogy_sathi_senior_mode', String(active));
  };

  const toggleSeniorMode = () => {
    setSeniorMode(!isSeniorMode);
  };

  useEffect(() => {
    if (isSeniorMode) {
      document.body.classList.add('senior-mode');
    } else {
      document.body.classList.remove('senior-mode');
    }
  }, [isSeniorMode]);

  return (
    <SeniorModeContext.Provider value={{ isSeniorMode, toggleSeniorMode, setSeniorMode }}>
      {children}
    </SeniorModeContext.Provider>
  );
};

export const useSeniorMode = () => {
  const context = useContext(SeniorModeContext);
  if (!context) {
    throw new Error('useSeniorMode must be used within a SeniorModeProvider');
  }
  return context;
};
