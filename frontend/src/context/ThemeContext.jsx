import { createContext, useContext, useEffect } from 'react';

/**
 * Application en mode sombre uniquement.
 * Le contexte reste expose (useTheme) pour compatibilite avec les composants
 * qui adaptent leurs couleurs (graphiques, etc.).
 */
const ThemeContext = createContext({ dark: true });

export const ThemeProvider = ({ children }) => {
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
  }, []);

  return <ThemeContext.Provider value={{ dark: true }}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => useContext(ThemeContext);
