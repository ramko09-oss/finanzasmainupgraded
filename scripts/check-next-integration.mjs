import {chromium,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs/promises';
const base='http://127.0.0.1:3000',out='docs/integracion-next/evidencias';
await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});
const context=await browser.newContext({viewport:{width:1366,height:900},recordVideo:{dir:out}});
context.setDefaultTimeout(15000);
const page=await context.newPage(),errors=[],checks=[];
context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));page.on('pageerror',e=>errors.push(e.message));
const check=(name,details={})=>{checks.push({name,pass:true,...details});console.log('PASS '+name);};
const fit=async p=>expect(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
const audit=async(name)=>{await page.waitForTimeout(900);const result=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21aa']).analyze();await fs.writeFile(`${out}/axe-${name}.json`,JSON.stringify(result.violations,null,2));expect(result.violations).toEqual([]);};
const finance=async(hash)=>{await page.goto(base+'/finanzas#'+hash);await page.locator('#app-container').waitFor();};
try {
  for(const route of ['','about']) {
    await page.goto(base+'/'+route);await expect(page.getByRole('main')).toHaveCount(1);
    await expect(page.locator('.site-header')).toHaveCount(1);await expect(page.locator('.site-footer')).toHaveCount(1);
    if(route)await expect(page.locator('.reference-post h3')).toBeVisible();
    const favorite=page.getByRole('button',{name:'Agregar a favoritos'});await favorite.focus();await page.keyboard.press('Space');await expect(page.getByRole('button',{name:'Quitar de favoritos'})).toHaveAttribute('aria-pressed','true');
    await page.locator('.skip-link').focus();await page.keyboard.press('Enter');await expect(page.getByRole('main')).toBeFocused();
    await audit(route||'inicio');await page.screenshot({path:`${out}/${route||'inicio'}.png`,fullPage:true});
  }
  check('Inicio y Acerca: layout, API real, favorito con teclado y salto al contenido');
  await page.goto(base+'/#historial');await expect(page).toHaveURL(/\/finanzas#historial/);await page.locator('#login-email').waitFor();
  await expect(page.locator('.site-header')).toBeVisible();await audit('acceso');
  const email=`integracion-${Date.now()}@example.test`,password='isolated-password';
  await page.locator('button[data-target="form-register"]').click();await page.locator('#reg-name').fill('Cuenta de prueba');await page.locator('#reg-email').fill(email);await page.locator('#reg-password').fill(password);await page.locator('#form-register button[type=submit]').click();
  await page.locator('#login-email').fill(email);await page.locator('#login-password').fill(password);await page.locator('#login-remember').check();await page.locator('#form-login button[type=submit]').click();await page.locator('#app-container').waitFor();
  check('Enlaces anteriores, registro y acceso mediante API real');
  const second=await context.newPage();await second.goto(base+'/finanzas');
  for(const p of [page,second])await expect(p.getByText('Avisos: conectado',{exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Sincronizar mis sesiones'}).click();
  for(const p of [page,second])await expect(p.getByRole('button',{name:'Notificaciones: 1 sin leer',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Notificaciones: 1 sin leer',exact:true}).click();await page.getByRole('button',{name:'Marcar como leída'}).click();
  await page.getByRole('navigation',{name:'Navegación principal',exact:true}).getByRole('link',{name:'Acerca',exact:true}).click();await expect(page).toHaveTitle('Acerca | SIDAA Finanzas');
  await page.getByRole('navigation',{name:'Navegación principal',exact:true}).getByRole('link',{name:'Mis finanzas',exact:true}).click();
  await page.getByRole('button',{name:'Notificaciones: 0 sin leer',exact:true}).click();await expect(page.locator('.notification-panel article')).toHaveCount(1);
  await page.getByRole('button',{name:'Limpiar avisos'}).click();await expect(page.locator('.notification-panel article')).toHaveCount(0);
  check('WebSocket de dos sesiones, contador, lectura y conservación al cambiar de ruta');
  await page.locator('.site-header').getByRole('button',{name:'Cambiar a tema oscuro',exact:true}).click();await expect(second.locator('html')).toHaveAttribute('data-theme','dark');await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  const persisted=await page.evaluate(()=>JSON.parse(localStorage.getItem('sidaa-app-store')));expect(Object.keys(persisted.state)).toEqual(['theme']);
  await page.locator('.site-header').getByRole('button',{name:'Cambiar a tema claro',exact:true}).click();check('Zustand: tema persistente, BroadcastChannel y exclusión de datos de cuenta del store persistido');
  console.log('Registrando movimiento');await finance('registrar');await page.locator('#tx-monto').fill('123.45');await page.locator('#tx-desc').fill('Movimiento de integración');await page.locator('#tx-fecha').fill('2026-12-05');
  await page.locator('#tx-monto').focus();await page.keyboard.press('Tab');expect(await page.evaluate(()=>document.activeElement?.tagName)).not.toBe('BODY');await audit('formulario');
  await page.locator('#form-transaction button[type=submit]').click();await expect(page).toHaveURL(/#analitica$/);
  console.log('Probando historial');await finance('historial');await expect(page.locator('#historial-tbody')).toContainText('Movimiento de integración');
  await page.locator('#historial-search').fill('Movimiento');await expect(page.locator('#historial-footer-info')).toHaveText('Actualizando búsqueda…');await expect(page.locator('#btn-delete-selected')).toBeDisabled();await expect(page.locator('#historial-footer-info')).not.toHaveText('Actualizando búsqueda…');await expect(page.locator('#historial-tbody tr')).toHaveCount(1);console.log('Filtro con debounce comprobado');
  await page.locator('#historial-filter-type').focus();await page.keyboard.press('ArrowDown');await page.keyboard.press('Enter');await page.locator('#historial-filter-type').selectOption('ALL');
  await page.screenshot({path:out+'/historial.png',fullPage:true});await audit('historial');
  await page.locator('#select-all-tx').check();page.once('dialog',d=>d.accept());await page.locator('#btn-delete-selected').click();await expect(page.locator('#historial-tbody')).not.toContainText('Movimiento de integración');
  check('Formulario, guardado, consulta, filtro con debounce y borrado');
  let apiMode='live',requests=0;
  await context.route('https://jsonplaceholder.typicode.com/posts?*',async route=>{requests++;if(apiMode==='error')await route.fulfill({status:503,body:'Fallo controlado'});else await route.continue();});
  await finance('catalogo');const cards=page.locator('.catalog-view > .experience-grid > .experience-card');await expect(cards).toHaveCount(3);
  await cards.first().getByRole('button',{name:'Agregar a favoritos'}).focus();await page.keyboard.press('Enter');await expect(cards.first().getByRole('button',{name:'Quitar de favoritos'})).toHaveAttribute('aria-pressed','true');
  const trigger=cards.first().getByRole('button',{name:'Ver detalle'});await trigger.focus();await page.keyboard.press('Enter');await expect(page.getByRole('dialog')).toBeVisible();
  for(let i=0;i<6;i++){await page.keyboard.press('Tab');expect(await page.getByRole('dialog').evaluate(d=>d.contains(document.activeElement))).toBe(true);}
  await page.screenshot({path:out+'/modal-teclado.png',fullPage:true});await page.keyboard.press('Escape');await expect(trigger).toBeFocused();
  await expect(page.locator('.remote-catalog .experience-card')).toHaveCount(6,{timeout:30000});await page.getByRole('button',{name:'Siguiente',exact:true}).click();await expect(page.getByText('Página 2 · 6 publicaciones',{exact:true})).toBeVisible();
  await page.waitForTimeout(1000);const before=requests;await page.getByRole('button',{name:'Anterior',exact:true}).click();await expect(page.getByText('Página 1 · 6 publicaciones',{exact:true})).toBeVisible();await page.waitForTimeout(350);expect(requests).toBe(before);
  await audit('catalogo');apiMode='error';await page.reload();await expect(page.getByRole('alert').filter({hasText:'No se pudieron cargar'})).toBeVisible({timeout:15000});apiMode='live';await page.getByRole('button',{name:'Reintentar publicaciones'}).click();await expect(page.locator('.remote-catalog .experience-card')).toHaveCount(6,{timeout:30000});
  check('Tarjetas tipadas, favoritos, modal React Aria, API, paginación, caché y recuperación');
  await page.emulateMedia({reducedMotion:'reduce'});await page.reload();await expect(cards).toHaveCount(3);await cards.last().scrollIntoViewIfNeeded();await page.waitForTimeout(400);
  expect(await cards.evaluateAll(es=>es.every(e=>['none','matrix(1, 0, 0, 1, 0, 0)'].includes(getComputedStyle(e).transform)))).toBe(true);
  const token=await page.evaluate(()=>localStorage.getItem('finanzas_jwt')||sessionStorage.getItem('finanzas_jwt'));
  const response=await context.request.post(base+'/api/transactions',{headers:{Authorization:`Bearer ${token}`},data:{tipo:'Ingreso',monto:9999999999.99,descripcion:'Importe largo de prueba',fecha:'2026-12-05'}});expect(response.status()).toBe(201);
  for(const width of [320,390,768,1440])for(const route of ['dashboard','resumen']) {
    await page.setViewportSize({width,height:900});await finance(route);await expect(page.getByRole('main')).toBeVisible();await fit(page);
    await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0);});await page.waitForTimeout(1200);await page.screenshot({path:`${out}/${route}-${width}.png`,fullPage:true});
  }
  await page.setViewportSize({width:1366,height:900});for(const route of ['analitica','graficas','directorio']){await finance(route);await expect(page.getByRole('heading',{level:1})).toBeVisible();await fit(page);}
  check('Movimiento reducido, ocho escenarios de importes largos y todas las vistas financieras');
  await page.locator('#btn-logout').click();await expect(page.locator('#app-container')).toHaveCount(0);await page.goto(base+'/finanzas#auth');await page.locator('#login-email').waitFor();expect(await page.evaluate(()=>localStorage.getItem('finanzas_jwt'))).toBeNull();
  expect(errors).toEqual([]);check('Cierre de sesión y ausencia de errores JavaScript');
  await fs.writeFile(out+'/aceptacion.json',JSON.stringify({date:new Date().toISOString(),origin:base,scope:'Next build producción; rutas Express, JWT y WS reales; base aislada en memoria; JSONPlaceholder real salvo fallo 503 inyectado',checks,errors},null,2));
  const video=page.video();await page.close();await video.saveAs(out+'/integracion.webm');await video.delete();
  await second.close();await second.video().delete();
} catch(error){await page.screenshot({path:out+'/fallo.png',fullPage:true});await fs.writeFile(out+'/fallo.json',JSON.stringify({message:error.message,url:page.url(),checks,errors},null,2));throw error;}finally{await context.close();await browser.close();}
