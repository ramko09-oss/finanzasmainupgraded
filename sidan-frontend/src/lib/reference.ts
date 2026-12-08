const origin = 'https://api.frankfurter.dev/v2';
const groups = [
  ['PEN', 'EUR', 'MXN', 'COP', 'CLP', 'BRL'],
  ['CAD', 'GBP', 'CHF', 'JPY', 'AUD', 'CNY'],
];
export const ratePages = groups.length;
export interface ExchangeRate { quote: string; rate: number; date: string }
export interface Institution { key: string; name: string; country: string; url: string }
const dateFormat = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeZone: 'UTC' });
const numberFormat = new Intl.NumberFormat('es-PE', { maximumSignificantDigits: 6 });
export function formatRate(row: ExchangeRate) {
  return `1 USD = ${numberFormat.format(row.rate)} ${row.quote}`;
}
export function formatRateDate(date: string) {
  return dateFormat.format(new Date(date + 'T12:00:00Z'));
}

async function request(path: string, fetcher: typeof fetch) {
  const response = await fetcher(origin + path, {
    next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error('La fuente de referencia no está disponible.');
  const data: unknown = await response.json();
  if (!Array.isArray(data) || !data.length) throw new Error('La fuente no devolvió datos.');
  return data;
}

export async function getRates(page: number, fetcher: typeof fetch = fetch): Promise<ExchangeRate[]> {
  const quotes = groups[page - 1];
  if (!Number.isInteger(page) || !quotes) throw new Error('Página inválida');
  const data = await request('/rates?base=USD&quotes=' + quotes.join(','), fetcher);
  return quotes.map(quote => {
    const row = data.find(entry => entry?.base === 'USD' && entry.quote === quote);
    if (!row || !Number.isFinite(row.rate) || row.rate <= 0 ||
        typeof row.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(row.date) ||
        !Number.isFinite(Date.parse(row.date)) || new Date(row.date).toISOString().slice(0, 10) !== row.date) {
      throw new Error('La fuente no devolvió las cotizaciones esperadas.');
    }
    return { quote, rate: row.rate, date: row.date };
  });
}

export async function getInstitutions(fetcher: typeof fetch = fetch): Promise<Institution[]> {
  const data = await request('/providers', fetcher);
  const regions = new Intl.DisplayNames('es', { type: 'region' });
  const institutions: Institution[] = [];
  for (const row of data) {
    if (typeof row?.key !== 'string' || typeof row.name !== 'string' ||
        typeof row.data_url !== 'string' || !URL.canParse(row.data_url) ||
        new URL(row.data_url).protocol !== 'https:') continue;
    const country = typeof row.country_code === 'string' && /^[A-Z]{2}$/.test(row.country_code)
      ? regions.of(row.country_code) || row.country_code : '';
    institutions.push({ key: row.key, name: row.name, country, url: row.data_url });
  }
  if (!institutions.length) throw new Error('No hay fuentes disponibles.');
  return institutions.sort((a, b) => a.name.localeCompare(b.name, 'es'));
}
