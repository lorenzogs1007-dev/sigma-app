import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => localStorage.getItem('sigma_theme_mode') || 'light');
  const [palette, setPalette] = useState(() => localStorage.getItem('sigma_theme_palette') || 'indigo');

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-mode', mode);
    root.setAttribute('data-palette', palette);
    localStorage.setItem('sigma_theme_mode', mode);
    localStorage.setItem('sigma_theme_palette', palette);
  }, [mode, palette]);

  const toggleMode = () => setMode((prev) => (prev === 'light' ? 'dark' : 'light'));

  return (
    <ThemeContext.Provider value={{ mode, palette, setMode, setPalette, toggleMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
