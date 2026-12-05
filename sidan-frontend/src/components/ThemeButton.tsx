'use client';
import { useAppStore } from '../store/appStore';
export default function ThemeButton({compact=false}:{compact?:boolean}) {
  const theme=useAppStore(s=>s.theme);const setTheme=useAppStore(s=>s.setTheme);const toggleTheme=()=>setTheme(theme==='dark'?'light':'dark');
  return <button type="button" className={compact?'theme-toggle-btn-compact':'theme-toggle-btn'} aria-label={`Cambiar a tema ${theme==='dark'?'claro':'oscuro'}`} onClick={toggleTheme}>☼{!compact&&` Modo ${theme==='dark'?'Claro':'Oscuro'}`}</button>;
}
