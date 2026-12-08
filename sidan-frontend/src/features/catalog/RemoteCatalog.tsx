import { useState } from 'react';
import { useExperiences } from './useExperiences';
import { formatRate, formatRateDate } from '../../lib/reference';

const names = new Intl.DisplayNames('es', { type: 'currency' });
export default function RemoteCatalog() {
  const [page, setPage] = useState(1);
  const query = useExperiences(page);
  const data = query.data;
  return <section className="remote-catalog" aria-labelledby="external-catalog-title">
    <h2 id="external-catalog-title">Cotizaciones de monedas</h2>
    <p>Valor de un dólar en cada moneda y fecha de la cotización. Fuente · <a href="https://frankfurter.dev/">Frankfurter</a>.</p>
    <div className="catalog-results" aria-busy={query.isFetching}>
      {query.isPending && <p role="status">Cargando cotizaciones…</p>}
      {query.isError && <div role="alert"><p>{query.error.message}</p><button className="btn" onClick={() => query.refetch()}>Reintentar cotizaciones</button></div>}
      {data && <><p role="status">Página {data.page} · {data.items.length} cotizaciones{query.isFetching ? ' · Actualizando…' : ''}</p>
        <div className="experience-grid">{data.items.map(row => <article key={row.quote} className="card experience-card">
          <h3>{names.of(row.quote)} ({row.quote})</h3><p><strong>{formatRate(row)}</strong></p><time dateTime={row.date}>{formatRateDate(row.date)}</time>
        </article>)}</div></>}
    </div>
    <nav className="catalog-pagination" aria-label="Páginas de cotizaciones">
      <button className="btn" disabled={page === 1 || query.isFetching} onClick={() => setPage(page - 1)}>Anterior</button>
      <button className="btn" disabled={!data || page >= data.pages || query.isFetching} onClick={() => setPage(page + 1)}>Siguiente</button>
    </nav>
  </section>;
}
