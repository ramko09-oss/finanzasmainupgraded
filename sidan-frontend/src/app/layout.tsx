import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import localFont from 'next/font/local';
import Providers from '../Providers';
import ThemeButton from '../components/ThemeButton';
import NavigationBridge from '../components/NavigationBridge';
import '../styles.css';
import '../App.css';
import './site.css';
const inter=localFont({src:'../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2',weight:'100 900',display:'swap',variable:'--font-inter',preload:true});
export const metadata:Metadata={title:{default:'SIDAA Finanzas',template:'%s | SIDAA Finanzas'},description:'Organiza ingresos, gastos y balances mensuales en SIDAA.'};
export default function RootLayout({children}:{children:ReactNode}){
  return <html lang="es" className={inter.variable} suppressHydrationWarning><body><Providers>
    <NavigationBridge /><header className="site-header"><Link className="site-brand" href="/">SIDAA <span>FINANZAS</span></Link><nav aria-label="Navegación principal"><Link href="/">Inicio</Link><Link href="/about">Acerca</Link><Link href="/finanzas">Mis finanzas</Link></nav><ThemeButton compact /></header>
    {children}
    <footer className="site-footer">SIDAA · Organización financiera personal · <Link href="/about">Conoce la plataforma</Link></footer>
  </Providers></body></html>;
}
