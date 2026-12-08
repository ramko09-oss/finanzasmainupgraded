import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import hero from '../../public/img/sidan-logo-mobile-large.webp';
import FavoriteButton from '../components/FavoriteButton';
export const metadata:Metadata={title:'Inicio',description:'Bienvenido a SIDAA: registra tus movimientos y comprende tu balance mensual.'};
export default function HomePage(){
  return <main tabIndex={-1} id="contenido-principal" className="site-main">
    <section className="site-hero"><div><p className="site-eyebrow">Tu dinero, con claridad</p><h1>Bienvenido a SIDAA</h1><p>Organiza tus ingresos y gastos, encuentra tus movimientos y revisa cuánto queda disponible cada mes.</p><Link className="btn btn-primary" href="/finanzas">Abrir mis finanzas</Link></div>
      <Image className="site-hero-image" src={hero} alt="SIDAA Finanzas" priority sizes="(max-width: 700px) 90vw, 544px" />
    </section>
    <section className="experience-grid" aria-label="Funciones de la plataforma">
      <article className="card experience-card"><h2>Balance mensual</h2><p>Compara los ingresos y gastos de cada mes y consulta el saldo disponible.</p><FavoriteButton id="resumen" /><Link className="btn" href="/finanzas#resumen">Consultar mi balance</Link></article>
      <article className="card experience-card"><h2>Registro diario</h2><p>Guarda cada operación con su importe, fecha y categoría.</p><Link className="btn" href="/finanzas#registrar">Registrar movimiento</Link></article>
      <article className="card experience-card"><h2>Historial ordenado</h2><p>Encuentra movimientos por concepto, fecha o importe.</p><Link className="btn" href="/finanzas#historial">Revisar historial</Link></article>
    </section>
  </main>;
}
