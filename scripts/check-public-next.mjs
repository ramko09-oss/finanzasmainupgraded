import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
const expected=process.argv[2];if(!/^[a-f0-9]{40}$/.test(expected||''))throw new Error('Indica el SHA completo publicado.');
const base='https://finanzasmainupgraded.onrender.com',folder=process.env.PUBLIC_EVIDENCE_DIR||'C:/Users/Shun/Downloads/Entregables_SIDAA_Semanas_09_a_12/verificacion-publicacion';
await fs.mkdir(folder,{recursive:true});
const browser=await chromium.launch({channel:'chrome'}),page=await browser.newPage({viewport:{width:1366,height:900}}),errors=[],checks=[];
page.on('pageerror',error=>errors.push(error.message));
try {
  const ready=await page.request.get(base+'/api/ready');
  const database=await ready.json();
  const health=await (await page.request.get(base+'/api/health')).json();expect(health.status).toBe('ok');expect(health.commit).toBe(expected);
  for(const route of ['','about','finanzas']) {
    const response=await page.goto(base+'/'+route,{timeout:60000});expect(response.status()).toBe(200);
    await expect(page.locator('.site-header')).toBeVisible();await expect(page.locator('.site-footer')).toHaveCount(1);
    if(route==='finanzas')await page.locator('#login-email').waitFor();else await expect(page.getByRole('heading',{level:1})).toBeVisible();
    expect(await page.locator('script[src*="/_next/"]').count()).toBeGreaterThan(0);
    await page.waitForTimeout(800);await page.screenshot({path:path.join(folder,`publico-${route||'inicio'}.png`),fullPage:true});
    checks.push({route:'/'+route,status:response.status(),title:await page.title()});
  }
  await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:path.join(folder,'publico-finanzas-movil.png'),fullPage:true});
  await page.goto(base+'/#directorio');await expect(page).toHaveURL(/\/finanzas#directorio/);await expect(page.getByRole('heading',{name:'Directorio de referencia'})).toBeVisible();
  const search=page.getByRole('searchbox');await search.fill('mexico');await expect(page.locator('.directory-users')).toContainText('México');
  for(const n of [1,2]) {const response=await page.request.get(base+'/referencias/tasas/'+n);expect(response.status()).toBe(200);const data=await response.json();expect(data.page).toBe(n);expect(data.items.length).toBe(6);}
  expect(errors).toEqual([]);
  await fs.writeFile(path.join(folder,'resultado-next.json'),JSON.stringify({date:new Date().toISOString(),expectedCommit:expected,health,database,readinessStatus:ready.status(),checks,nextAssets:true,legacyBookmark:true,mobileNoOverflow:true,browserErrors:errors,scope:'Comprobación pública de solo lectura. La respuesta del servicio confirma el SHA servido; no se consultó el panel privado de Render ni se escribieron movimientos.'},null,2));
  console.log('Render sirve el SHA publicado. Rutas públicas, catálogo y directorio comprobados. Base de datos:',ready.status(),database.database);
  expect(ready.status(),'Disponibilidad de cuentas y movimientos').toBe(200);
}finally{await browser.close();}
