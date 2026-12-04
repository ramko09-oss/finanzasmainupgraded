import { chromium } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const page = await context.newPage();
const evidence = 'docs/mejoras-prioritarias/evidencias';
const results = [];
for (const theme of ['light', 'dark']) {
  await page.goto('http://127.0.0.1:3002/');
  await page.evaluate(t => localStorage.setItem('finanzas_theme', t), theme);
  await page.reload(); await page.locator('#login-email').waitFor();
  await page.waitForTimeout(1200);
  results.push({ view: 'acceso', theme, violations: (await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()).violations.map(v=>({id:v.id, nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})) });
  await page.screenshot({ path: `${evidence}/acceso-${theme}.png`, fullPage: true });
}
await page.locator('#login-email').fill('prueba@example.test');
await page.locator('#login-password').fill('test-password');
await page.locator('#form-login').evaluate(f=>f.requestSubmit());
await page.locator('#app-container').waitFor();
for (const route of ['dashboard','registrar','historial','analitica','resumen','graficas']) {
  await page.goto(`http://127.0.0.1:3002/#${route}`);
  await page.locator('h1').waitFor();
  await page.waitForTimeout(1200);
  results.push({view:route, violations:(await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze()).violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});
}
await fs.writeFile(`${evidence}/axe.json`,JSON.stringify(results,null,2));
console.log(JSON.stringify(results.map(r=>({view:r.view,theme:r.theme,violations:r.violations})),null,2));
await browser.close();
