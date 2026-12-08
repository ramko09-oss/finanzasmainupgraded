import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from '../sidan-frontend/node_modules/vite/dist/node/index.js';
import { fileURLToPath } from 'node:url';

test('Referencias financieras con fuente fechada, páginas distintas y enlaces oficiales', async () => {
  const vite = await createServer({ root: fileURLToPath(new URL('../sidan-frontend', import.meta.url)), server: { middlewareMode: true, hmr: false }, logLevel: 'error' });
  try {
    const { getRates, getInstitutions } = await vite.ssrLoadModule('/src/lib/reference.ts');
    async function rates(url, options) {
      assert.equal(options.next.revalidate, 3600);
      const quotes = new URL(url).searchParams.get('quotes').split(',');
      return Response.json(quotes.map(quote => ({ base: 'USD', quote, date: '2026-12-07', rate: 2.5 })));
    }
    const first = await getRates(1, rates), second = await getRates(2, rates);
    assert.equal(first.length, 6);
    assert.equal(new Set([...first, ...second].map(row => row.quote)).size, 12);
    await assert.rejects(getRates(3, rates));
    for (const bad of [async () => new Response('', { status: 503 }), async () => Response.json([]), async () => Response.json([{ quote: 'PEN' }])]) {
      await assert.rejects(getRates(1, bad));
    }
    const rows = await getInstitutions(async () => Response.json([
      { key: 'B', name: 'Institución', country_code: 'PE', data_url: 'https://example.org/tasas' },
      { key: 'X', name: 'Sin fuente', data_url: 'data:text/plain,x' },
    ]));
    assert.deepEqual(rows, [{ key: 'B', name: 'Institución', country: 'Perú', url: 'https://example.org/tasas' }]);
  } finally { await vite.close(); }
});
