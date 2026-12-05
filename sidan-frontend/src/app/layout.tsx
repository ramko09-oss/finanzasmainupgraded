import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import Providers from '../Providers';
import ThemeButton from '../components/ThemeButton';
import '../styles.css';
import '../App.css';
import '../fonts.css';
import './site.css';
export const metadata:Metadata={title:{default:'SIDAA Finanzas',template:'%s | SIDAA Finanzas'},description:'Organiza ingresos, gastos y balances mensuales en SIDAA.'};
export default function RootLayout({children}:{children:ReactNode}){
  return <html lang="es" suppressHydrationWarning><body><Providers>
    <header className="site-header"><Link className="site-brand" href="/">SIDAA <span>FINANZAS</span></Link><nav aria-label="Navegación principal"><Link href="/">Inicio</Link><Link href="/about">Acerca</Link><Link href="/finanzas">Mis finanzas</Link></nav><ThemeButton compact /></header>
    {children}
    <footer className="site-footer">SIDAA · Organización financiera personal · <Link href="/about">Conoce la plataforma</Link></footer>
  </Providers></body></html>;
}
