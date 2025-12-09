
import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { Language } from '../types';
import { translations } from '../translations';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: typeof translations['en'];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language | null>(null);

  // Default to English if null, but UI will handle null to show selector
  const activeLanguage = language || 'en';

  return (
    <LanguageContext.Provider value={{ 
        language: activeLanguage, 
        setLanguage: (lang: Language) => setLanguage(lang),
        t: translations[activeLanguage]
    }}>
      {/* If language is not selected yet, we handle it in App.tsx or here. 
          For cleaner App structure, we pass the null state logic up or handle rendering there.
      */}
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// Export a way to check if language is selected (for the splash screen)
export const useLanguageSelection = () => {
    const [selected, setSelected] = useState<Language | null>(null);
    return { selected, setSelected };
}
