import {chromium,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
const out='docs/semana-12/evidencias';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const context=await browser.newContext({viewport:{width:1366,height:900},recordVideo:{dir:out}});
const page=await context.newPage();const errors=[];page.on('pageerror',error=>errors.push(error.message));const checks=[];
try{
  for(const route of ['','about']){
    await page.goto('http://127.0.0.1:3000/'+route);
    await expect(page.getByRole('main')).toHaveCount(1);await expect(page.locator('header.site-header')).toHaveCount(1);await expect(page.locator('footer.site-footer')).toHaveCount(1);
    await expect(page).toHaveTitle(route?'Acerca | SIDAA Finanzas':'Inicio');
    if(!route)expect(await page.locator('.site-hero-image').evaluate(i=>i.naturalWidth>0)).toBe(true);
    if(route)await expect(page.locator('.reference-post h3')).toBeVisible();
    const favorite=page.getByRole('button',{name:'Agregar a favoritos'});await favorite.focus();await page.keyboard.press('Space');await expect(page.getByRole('button',{name:'Quitar de favoritos'})).toHaveAttribute('aria-pressed','true');
    const audit=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();checks.push({route:'/'+route,axeViolations:audit.violations});expect(audit.violations).toEqual([]);
    await page.screenshot({path:`${out}/${route||'inicio'}-escritorio.png`,fullPage:true});
    await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:`${out}/${route||'inicio'}-movil.png`,fullPage:true});await page.setViewportSize({width:1366,height:900});
  }
  await page.getByRole('navigation').getByRole('link',{name:'Inicio',exact:true}).click();await expect(page.getByRole('heading',{name:'Bienvenido a SIDAA'})).toBeVisible();
  await page.getByRole('button',{name:'Cambiar a tema oscuro',exact:true}).click();await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  await page.getByRole('navigation').getByRole('link',{name:'Mis finanzas',exact:true}).click();
  await page.locator('#login-email').fill('next@example.test');await page.locator('#login-password').fill('isolated-password');await page.locator('#form-login').evaluate(f=>f.requestSubmit());await page.locator('#app-container').waitFor();
  await page.goto('http://127.0.0.1:3000/finanzas#historial');await page.locator('#historial-search').waitFor();
  await page.clock.install();await page.locator('#historial-search').fill('Ingreso');await expect(page.locator('#historial-search')).toHaveValue('Ingreso');await expect(page.locator('#historial-footer-info')).toHaveText('Actualizando búsqueda…');await expect(page.locator('#btn-delete-selected')).toBeDisabled();await page.clock.runFor(250);await expect(page.locator('#historial-tbody tr')).toHaveCount(1);await expect(page.locator('#historial-tbody')).toContainText('Ingreso de prueba');
  await page.screenshot({path:out+'/finanzas-filtro.png',fullPage:true});
  expect(errors).toEqual([]);await fs.writeFile(out+'/aceptacion.json',JSON.stringify({date:new Date().toISOString(),origin:'build Next en localhost:3000; API financiera aislada; About consulta API pública real',checks,navigation:true,metadata:true,favoriteKeyboard:true,themePersistence:true,financeLogin:true,debouncedFilter:true,browserErrors:errors},null,2));
  const video=page.video();await page.close();await video.saveAs(out+'/demostracion-semana-12.webm');await video.delete();
  const report=await browser.newPage({viewport:{width:1280,height:1000}});
  for(const phase of ['antes','despues'])for(const route of ['inicio','about']){await report.goto(pathToFileURL(path.resolve(`${out}/${phase}-${route}-1.report.html`)).href);await report.screenshot({path:`${out}/lighthouse-${phase}-${route}.png`});}
}finally{await context.close();await browser.close();}
console.log('Rutas, layout, API, favorito, tema, teclado, móvil y filtro: correctos.');
