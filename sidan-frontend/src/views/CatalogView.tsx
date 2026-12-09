import RemoteCatalog from '../features/catalog/RemoteCatalog';
import { useState } from 'react';
import type { Experience } from '../types/experience';
import { useFavorites } from '../hooks/useFavorites';
import ExperienceCard from '../components/ExperienceCard';
import DetailDialog from '../components/DetailDialog';
export const experiences: Experience[] = [
  { id: 'registro', title: 'Registro diario', description: 'Anota ingresos y gastos con fecha, importe y categoría para mantener tus movimientos al día.', category: 'registro', href: '#registrar' },
  { id: 'resumen', title: 'Balance mensual', description: 'Compara ingresos y gastos del mes y consulta el saldo que queda disponible.', category: 'análisis', href: '#resumen' },
  { id: 'historial', title: 'Consulta de movimientos', description: 'Encuentra operaciones por concepto, importe o fecha y revisa tu historial.', category: 'consulta', href: '#historial' }
];
const scores = [1, 2, 3, 4, 5];
type Ratings = Partial<Record<string, number>>;

function readRatings(storageKey: string): Ratings {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) || '{}');
    return Object.fromEntries(experiences.filter(tool => scores.includes(saved?.[tool.id]))
      .map(tool => [tool.id, saved[tool.id]]));
  } catch { return {}; }
}

export default function CatalogView({ userId }: { userId: string | number }) {
  const storageKey = `sidaa-tool-ratings:${userId}`;
  const [ratings, setRatings] = useState<Ratings>(() => readRatings(storageKey));
  function rate(id: string, value: number | undefined) {
    const next = { ...ratings };
    if (value === undefined) delete next[id];
    else next[id] = value;
    setRatings(next);
    try { sessionStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* The current view still works if storage is unavailable. */ }
  }
  const { isFavorite, toggleFavorite } = useFavorites();
  const [selected, setSelected] = useState<string | null>(null);
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const visible = onlyFavorites ? experiences.filter(item => isFavorite(item.id)) : experiences;
  const item = experiences.find(item => item.id === selected);
  return <section className="view view-active catalog-view">
    <div className="view-header"><div><h1>Herramientas financieras</h1><p>Elige cómo revisar y organizar tus finanzas.</p></div></div>
    <label><input type="checkbox" checked={onlyFavorites} onChange={e => setOnlyFavorites(e.target.checked)} /> Solo mis herramientas favoritas</label>
    {onlyFavorites && !visible.length && <p role="status">Todavía no tienes herramientas favoritas en esta pestaña. Desmarca el filtro para verlas todas.</p>}
    <div className="experience-grid">{visible.map(item => <ExperienceCard key={item.id}
      item={{ ...item, rating: ratings[item.id] }} favorite={isFavorite(item.id)}
      onRate={rate} onToggleFavorite={toggleFavorite} onSelect={setSelected} />)}</div>
    <RemoteCatalog />
    {item && <DetailDialog title={item.title} onClose={() => setSelected(null)}><p>{item.description}</p><a className="btn btn-primary" href={item.href}>Abrir herramienta</a></DetailDialog>}
  </section>;
}
