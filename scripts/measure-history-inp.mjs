import { readFile } from 'node:fs/promises';
import { expect } from '@playwright/test';

// El observador se carga únicamente en las páginas de prueba.
export async function measureHistoryINP(context, base) {
  const source = await readFile(new URL('../sidan-frontend/node_modules/next/dist/compiled/web-vitals/web-vitals.js', import.meta.url), 'utf8');
  const samples = [];
  for (let run = 1; run <= 3; run++) {
    const page = await context.newPage();
    try {
      const cdp = await context.newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
      await page.addInitScript({ content: `(() => {
        const module = { exports: {} }, __dirname = '';
        ${source}
        module.exports.onINP(metric => {
          window.historyINP = { ms: metric.value, events: metric.entries.map(entry => entry.name) };
        }, { reportAllChanges: true, durationThreshold: 16 });
      })();` });
      await page.goto(base + '/finanzas#historial');
      await expect(page.locator('#historial-tbody')).toContainText('Movimiento de integración');
      const search = page.locator('#historial-search');
      await search.click();
      await search.pressSequentially('Movimiento', { delay: 70 });
      await expect(page.locator('#historial-footer-info')).not.toHaveText('Actualizando búsqueda…');
      await expect(page.locator('#historial-tbody tr')).toHaveCount(1);
      await search.press('Tab');
      await page.waitForFunction(() => Number.isFinite(window.historyINP?.ms));
      // Deja que el navegador entregue las entradas de la última pulsación.
      await page.evaluate(() => new Promise(resolve => requestIdleCallback(resolve, {timeout: 1000})));
      await page.waitForTimeout(500);
      samples.push({ run, ...await page.evaluate(() => window.historyINP) });
    } finally { await page.close(); }
  }
  return {
    measuredAt: new Date().toISOString(), browser: context.browser().version(),
    route: '/finanzas#historial', environment: 'Build de producción local, base aislada, Chrome de escritorio, CPU x4',
    method: 'web-vitals onINP, 3 visitas nuevas. Clic en búsqueda, escritura de Movimiento y salida con Tab.',
    scope: 'Medición de laboratorio con un movimiento. Sin muestra de usuarios reales ni comparación anterior de INP.',
    samples
  };
}
