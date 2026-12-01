import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from 'react';

type Theme = 'light' | 'dark';

interface ThemeProviderProps {
  readonly children: React.ReactNode;
  readonly defaultTheme?: Theme;
}

interface ThemeProviderState {
  readonly theme: Theme;
  readonly setTheme: (theme: Theme) => void;
}

const ThemeProviderContext = createContext<ThemeProviderState | undefined>(undefined);

const THEME_CHANGE_EVENT = 'theme-change';

const THEME_COLORS: Record<Theme, string> = {
  dark: '#14161a',
  light: '#f6f4ee',
};

// Runs synchronously before hydration to avoid a dark-to-light flash.
export const THEME_INIT_SCRIPT = `(function(){try{if(localStorage.getItem('theme')==='light'){var d=document.documentElement;d.classList.add('light');d.style.colorScheme='light';var m=document.querySelector('meta[name="theme-color"]');if(m){m.setAttribute('content','${THEME_COLORS.light}');}}}catch(e){}})();`;

function subscribeToTheme(onChange: () => void) {
  window.addEventListener('storage', onChange);
  window.addEventListener(THEME_CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('storage', onChange);
    window.removeEventListener(THEME_CHANGE_EVENT, onChange);
  };
}

function setTheme(theme: Theme) {
  localStorage.setItem('theme', theme);
  // Storage events only reach other tabs; notify this tab as well.
  window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
}

export function ThemeProvider({ children, defaultTheme = 'dark' }: ThemeProviderProps) {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    () => {
      const stored = localStorage.getItem('theme');
      return stored === 'light' || stored === 'dark' ? stored : defaultTheme;
    },
    () => defaultTheme,
  );

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.add(theme);
    root.style.colorScheme = theme;
    window.document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme]);
    return () => {
      root.classList.remove(theme);
      root.style.removeProperty('color-scheme');
    };
  }, [theme]);

  const value = useMemo(() => ({ theme, setTheme }), [theme]);

  return <ThemeProviderContext.Provider value={value}>{children}</ThemeProviderContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeProviderContext);

  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }

  return context;
}
