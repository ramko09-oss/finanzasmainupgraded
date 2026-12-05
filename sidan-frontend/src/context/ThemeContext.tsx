import { createContext, useContext, type ReactNode } from 'react';
import { useTheme as useStoredTheme } from '../hooks/usePreferences.js';
export type Theme = 'light'|'dark';
interface ThemeContextValue {theme:Theme;setTheme:(theme:Theme)=>void;toggleTheme:()=>void}
const ThemeContext=createContext<ThemeContextValue|undefined>(undefined);
export function ThemeProvider({children}:{children:ReactNode}) {
  const [theme,setTheme]=useStoredTheme() as [Theme,(theme:Theme)=>void];
  return <ThemeContext.Provider value={{theme,setTheme,toggleTheme:()=>setTheme(theme==='dark'?'light':'dark')}}>{children}</ThemeContext.Provider>;
}
export function useThemeContext(){const value=useContext(ThemeContext);if(!value)throw new Error('useThemeContext debe usarse dentro de ThemeProvider');return value;}
