import { useThemeContext } from '../context/ThemeContext';
export default function ThemeButton({compact=false}:{compact?:boolean}) {
  const {theme,toggleTheme}=useThemeContext();
  return <button type="button" className={compact?'theme-toggle-btn-compact':'theme-toggle-btn'} aria-label={`Cambiar a tema ${theme==='dark'?'claro':'oscuro'}`} onClick={toggleTheme}>☼{!compact&&` Modo ${theme==='dark'?'Claro':'Oscuro'}`}</button>;
}
