import type { Metadata } from 'next';
import Link from 'next/link';
import { getRates, formatRate, formatRateDate } from '../../lib/reference';

export const metadata: Metadata = { title: 'Acerca', description: 'Conoce cómo SIDAA organiza tus movimientos y cómo interpretar las monedas.' };
export const revalidate = 3600;

export default async function AboutPage() {
  const rates = await getRates(1).catch(() => []);
  return <main tabIndex={-1} id="contenido-principal" className="site-main">
    <h1>Acerca de SIDAA</h1>
    <p className="site-lead">Un registro personal de lo que entra, lo que gastas y cuánto te queda cada mes.</p>
    <div className="experience-grid">
      <article className="card experience-card"><h2>Tus movimientos</h2><p>Guarda cada ingreso o gasto con su fecha. Desde el historial puedes buscarlo, corregirlo o eliminarlo.</p><Link href="/finanzas#historial" className="btn">Abrir mi historial</Link></article>
      <article className="card experience-card"><h2>Tu balance</h2><p>El resumen compara tus ingresos y gastos del mes que elijas. Al usar tu cuenta en otra pestaña, los avisos te permiten seguir sus cambios.</p><Link href="/finanzas#resumen" className="btn">Consultar mi resumen</Link></article>
    </div>
    <section className="card reference-post" aria-labelledby="reference-title">
      <h2 id="reference-title">Tipos de cambio de referencia</h2>
      <p>Consulta cuánto representa un dólar según la última fecha publicada. Tus movimientos se contabilizan en USD con las tasas fijas indicadas en el formulario.</p>
      {rates.length ? <ul>{rates.slice(0, 3).map(row => <li key={row.quote}><strong>{formatRate(row)}</strong> · <time dateTime={row.date}>{formatRateDate(row.date)}</time></li>)}</ul> : <p role="status">Las cotizaciones están temporalmente fuera de servicio. Puedes seguir usando tus finanzas.</p>}
      <p>Fuente de las cotizaciones · <a href="https://frankfurter.dev/">Frankfurter</a></p>
      <Link href="/finanzas#catalogo">Ver todas las cotizaciones</Link>
    </section>
  </main>;
}
