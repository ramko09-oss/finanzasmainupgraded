import type { ExchangeRate } from '../../lib/reference';
export interface CatalogPage { page: number; pages: number; items: ExchangeRate[] }
export async function getExperiences(page: number, signal?: AbortSignal): Promise<CatalogPage> {
  const response = await fetch('/referencias/tasas/' + page, { signal });
  if (!response.ok) throw new Error('No se pudieron cargar las cotizaciones. Intenta nuevamente.');
  return response.json();
}
