import { chromium, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
const out=process.env.EVIDENCE_DIR||'docs/semana-09/evidencias'; await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
const context=await browser.newContext({viewport:{width:1366,height:900},recordVideo:{dir:out,size:{width:1366,height:900}}});
const page=await context.newPage(); const results=[];
try {
  await page.goto('http://127.0.0.1:3002/');
  await page.locator('#login-email').fill('semana9@example.test');
  await page.locator('#login-password').fill('isolated-password');
  await page.locator('#form-login').evaluate(form=>form.requestSubmit());
  await page.locator('#app-container').waitFor();
  await page.goto('http://127.0.0.1:3002/#catalogo');
  const cards=page.locator('.experience-card'); await expect(cards).toHaveCount(3);
  await page.waitForTimeout(800); await cards.first().hover();
  await page.getByRole('button',{name:'Agregar a favoritos'}).first().focus(); await page.keyboard.press('Enter');
  await expect(page.getByRole('button',{name:'Quitar de favoritos'})).toHaveAttribute('aria-pressed','true');
  const trigger=page.getByRole('button',{name:'Ver detalle'}).first(); await trigger.focus(); await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  for(let i=0;i<6;i++){ await page.keyboard.press('Tab'); expect(await page.getByRole('dialog').evaluate(d=>d.contains(document.activeElement))).toBeTruthy(); }
  await page.screenshot({path:out+'/modal-teclado.png',fullPage:true});
  await page.keyboard.press('Escape'); await expect(page.getByRole('dialog')).toHaveCount(0); await expect(trigger).toBeFocused(); await page.waitForTimeout(1200);
  results.push({test:'favoritos, modal, confinamiento de foco, Escape y retorno',pass:true});
  const axe=await new AxeBuilder({page}).analyze(); results.push({test:'axe',violations:axe.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}))});
  await page.screenshot({path:out+'/tarjetas-escritorio.png',fullPage:true});
  await page.setViewportSize({width:390,height:844}); await page.emulateMedia({reducedMotion:'reduce'}); await page.reload();
  await expect(cards).toHaveCount(3); await page.waitForTimeout(600); await cards.last().scrollIntoViewIfNeeded();
  const transforms=await cards.evaluateAll(es=>es.map(e=>getComputedStyle(e).transform));
  expect(transforms.every(t=>t==='none'||t==='matrix(1, 0, 0, 1, 0, 0)')).toBeTruthy();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.screenshot({path:out+'/movil-movimiento-reducido.png',fullPage:true});
  results.push({test:'móvil, scroll y movimiento reducido',pass:true,transforms});
  await fs.writeFile(out+'/pruebas.json',JSON.stringify(results,null,2));
  console.log(JSON.stringify(results));
  expect(axe.violations).toHaveLength(0);
  const video=page.video(); await page.close(); await video.saveAs(out+'/demostracion-semana-09.webm'); await video.delete();
} finally { await context.close(); await browser.close(); }
