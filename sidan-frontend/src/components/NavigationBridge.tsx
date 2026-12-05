'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

/** Conserva los marcadores de la versión anterior de la plataforma. */
export default function NavigationBridge() {
  const router = useRouter();
  useEffect(() => {
    const navigate = () => {
      if (location.pathname === '/' && /^#(auth|dashboard|resumen|registrar|historial|analitica|graficas|catalogo|directorio)$/.test(location.hash)) {
        router.replace('/finanzas' + location.hash);
      }
    };
    navigate();
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, [router]);
  return <a className="skip-link" href="#contenido-principal" onClick={event => {
    const main = document.querySelector<HTMLElement>('main');
    if (main) { event.preventDefault(); main.focus(); main.scrollIntoView({block:'start'}); }
  }}>Saltar al contenido principal</a>;
}
