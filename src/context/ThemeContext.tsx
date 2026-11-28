import React, { createContext, useContext, useEffect, useState } from 'react';
import { DesignChoiceId, DESIGN_CHOICES } from '../components/redesign/designChoices';

export type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  theme: ThemeMode;
  setTheme: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  designChoice: DesignChoiceId;
  setDesignChoice: (choice: DesignChoiceId) => void;
  cleanPreview: boolean;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

const STORAGE_KEY = 'bumimas_erp_theme';
const DESIGN_STORAGE_KEY = 'bumimas_portal_design_choice';

function resolveInitialDesignChoice(): DesignChoiceId {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const param = params.get('choice') || params.get('design');
    if (param) {
      const idx = Number(param);
      if (idx >= 1 && idx <= DESIGN_CHOICES.length) {
        return DESIGN_CHOICES[idx - 1].id;
      }
      const match = DESIGN_CHOICES.find((c) => c.id === param);
      if (match) return match.id;
    }
    try {
      const saved = window.localStorage.getItem(DESIGN_STORAGE_KEY) as DesignChoiceId | null;
      if (saved && DESIGN_CHOICES.some((c) => c.id === saved)) {
        return saved;
      }
    } catch {
      // Ignore storage errors
    }
  }
  return 'sawah-fajar';
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved === 'light' || saved === 'dark') {
          return saved;
        }
      } catch {
        // Ignore storage errors in restricted environments
      }
    }
    return 'light';
  });

  const [designChoice, setDesignChoiceState] = useState<DesignChoiceId>(resolveInitialDesignChoice);
  const [cleanPreview] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('clean') === '1';
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-design', designChoice);
    try {
      window.localStorage.setItem(DESIGN_STORAGE_KEY, designChoice);
    } catch {
      // Ignore storage errors
    }
  }, [designChoice]);

  const setTheme = (mode: ThemeMode) => setThemeState(mode);
  const toggleTheme = () => setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  const setDesignChoice = (choice: DesignChoiceId) => setDesignChoiceState(choice);

  return (
    <ThemeContext.Provider
      value={{ theme, setTheme, toggleTheme, designChoice, setDesignChoice, cleanPreview }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
};
