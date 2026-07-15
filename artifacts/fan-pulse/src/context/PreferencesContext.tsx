import { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type TextSize = 'base' | 'large' | 'xl';
export type Language = 'en' | 'es' | 'pt' | 'fr' | 'ar' | 'hi' | 'te' | 'zh';

interface PreferencesContextType {
  highContrast: boolean;
  setHighContrast: (val: boolean) => void;
  textSize: TextSize;
  setTextSize: (val: TextSize) => void;
  language: Language;
  setLanguage: (val: Language) => void;
}

const PreferencesContext = createContext<PreferencesContextType | undefined>(undefined);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [highContrast, setHighContrast] = useState<boolean>(false);
  const [textSize, setTextSize] = useState<TextSize>('base');
  const [language, setLanguage] = useState<Language>('en');

  // Load from localStorage on mount
  useEffect(() => {
    const storedContrast = localStorage.getItem('fanpulse-highcontrast');
    if (storedContrast) setHighContrast(storedContrast === 'true');

    const storedTextSize = localStorage.getItem('fanpulse-textsize') as TextSize;
    if (storedTextSize) setTextSize(storedTextSize);

    const storedLang = localStorage.getItem('fanpulse-lang') as Language;
    if (storedLang) setLanguage(storedLang);
  }, []);

  // Update HTML classes & localStorage for high contrast
  useEffect(() => {
    if (highContrast) {
      document.documentElement.classList.add('high-contrast');
    } else {
      document.documentElement.classList.remove('high-contrast');
    }
    localStorage.setItem('fanpulse-highcontrast', String(highContrast));
  }, [highContrast]);

  // Update HTML classes & localStorage for text size
  useEffect(() => {
    document.documentElement.classList.remove('text-size-base', 'text-size-large', 'text-size-xl');
    document.documentElement.classList.add(`text-size-${textSize}`);
    localStorage.setItem('fanpulse-textsize', textSize);
  }, [textSize]);

  // Sync language to localStorage
  useEffect(() => {
    localStorage.setItem('fanpulse-lang', language);
  }, [language]);

  return (
    <PreferencesContext.Provider
      value={{
        highContrast,
        setHighContrast,
        textSize,
        setTextSize,
        language,
        setLanguage
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error('usePreferences must be used within a PreferencesProvider');
  }
  return context;
}
