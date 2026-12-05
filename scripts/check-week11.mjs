import { chromium,expect } from '@playwright/test';
import fs from 'node:fs/promises';
const out='docs/semana-11/evidencias';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});const context=await browser.newContext({viewport:{width:1366,height:900},recordVideo:{dir:out}});
const page=await context.newPage();const requests=[];let mode='live';
await context.route('https://jsonplaceholder.typicode.com/posts?*',async route=>{
  requests.push(route.request().url());
  if(mode==='error')return route.fulfill({status:503,body:'No disponible'});
  // Retraso de red controlado para capturar el estado de carga; la respuesta procede de la API.
  await new Promise(r=>setTimeout(r,700));await route.continue();
});
try {
  await page.goto('http://127.0.0.1:3002/');await page.locator('#login-email').fill('query@example.test');await page.locator('#login-password').fill('isolated-password');await page.locator('#form-login').evaluate(f=>f.requestSubmit());await page.locator('#app-container').waitFor();
  await page.goto('http://127.0.0.1:3002/#catalogo');await page.getByText('Cargando publicaciones…').waitFor();await page.screenshot({path:out+'/carga.png',fullPage:true});
  await expect(page.locator('.remote-catalog .experience-card')).toHaveCount(6,{timeout:30000});
  const first=await page.locator('.remote-catalog h2').nth(1).textContent();
  await page.screenshot({path:out+'/catalogo-pagina-1.png',fullPage:true});
  await expect(page.getByRole('button',{name:'Anterior',exact:true})).toBeDisabled();
  await page.getByRole('button',{name:'Siguiente',exact:true}).click();await expect(page.getByText('Página 2 · 6 publicaciones',{exact:true})).toBeVisible();
  await expect(page.locator('.remote-catalog h2').nth(1)).not.toHaveText(first);
  await page.screenshot({path:out+'/catalogo-pagina-2.png',fullPage:true});
  const before=requests.length;await page.getByRole('button',{name:'Anterior',exact:true}).click();await expect(page.getByText('Página 1 · 6 publicaciones',{exact:true})).toBeVisible();await page.waitForTimeout(400);expect(requests.length).toBe(before);
  const second=await context.newPage();await second.goto('http://127.0.0.1:3002/');
  await page.getByRole('button',{name:'Cambiar a tema oscuro',exact:true}).click();
  await expect(second.locator('html')).toHaveAttribute('data-theme','dark');await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  const persisted=await page.evaluate(()=>JSON.parse(localStorage.getItem('sidaa-app-store')));expect(Object.keys(persisted.state)).toEqual(['theme']);
  await page.screenshot({path:out+'/tema-persistente.png',fullPage:true});
  mode='error';await page.reload();await expect(page.getByRole('alert').filter({hasText:'No se pudieron cargar'})).toBeVisible({timeout:15000});await page.screenshot({path:out+'/error-api.png',fullPage:true});
  mode='live';await page.getByRole('button',{name:'Reintentar publicaciones'}).click();await expect(page.locator('.remote-catalog .experience-card')).toHaveCount(6,{timeout:30000});
  await page.setViewportSize({width:390,height:844});await page.screenshot({path:out+'/catalogo-movil.png',fullPage:true});
  await fs.writeFile(out+'/pruebas-query-store.json',JSON.stringify({fecha:'2026-12-04',source:'API real JSONPlaceholder; únicamente el escenario 503 es inyectado',requests,cache:{beforeReturn:before,afterReturn:before},persisted,persistence:true,broadcastChannel:true,recovery:true},null,2));
  const video=page.video();await page.close();await video.saveAs(out+'/demostracion-semana-11.webm');await video.delete();await second.close();await second.video().delete();
}finally{await context.close();await browser.close();}
console.log('API real, caché, error/recuperación, persistencia y BroadcastChannel: correctos.');
