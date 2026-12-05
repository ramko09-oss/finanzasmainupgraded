import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import {pathToFileURL,fileURLToPath} from 'node:url';
import path from 'node:path';
const dir='docs/entrega-semanas-09-12';
const delivery='C:/Users/Shun/Downloads/Entregables_SIDAA_Semanas_09_a_12';
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const page=await browser.newPage({viewport:{width:1366,height:900}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
try{
  await page.goto('http://127.0.0.1:3002/');await page.locator('#login-email').fill('filter@example.test');await page.locator('#login-password').fill('isolated-password');await page.locator('#form-login').evaluate(f=>f.requestSubmit());await page.locator('#app-container').waitFor();
  await page.goto('http://127.0.0.1:3002/#historial');await page.locator('#historial-search').waitFor();await page.clock.install();
  await page.locator('#historial-search').fill('Ingreso');await expect(page.locator('#historial-search')).toHaveValue('Ingreso');await expect(page.locator('#historial-footer-info')).toHaveText('Actualizando búsqueda…');await expect(page.locator('#btn-delete-selected')).toBeDisabled();await page.clock.runFor(250);await expect(page.locator('#historial-tbody tr')).toHaveCount(1);await expect(page.locator('#historial-tbody')).toContainText('Ingreso de prueba');await page.screenshot({path:dir+'/filtro-main.png',fullPage:true});
  const links=[];const pages=[delivery+'/00_EMPEZAR_AQUI.html',...['mejoras-prioritarias','semana-09','semana-10','semana-11','semana-12','entrega-semanas-09-12'].map(f=>`${delivery}/docs/${f}/README.html`),`${delivery}/docs/entrega-semanas-09-12/INSTALACION.html`];
  for(const file of pages){const html=await fs.readFile(file,'utf8');for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){const href=match[1];if(/^(https?:|data:|#)/.test(href))continue;const target=new URL(href,pathToFileURL(file));await fs.access(fileURLToPath(target));links.push(target.href);}}
  await page.clock.resume();await page.goto(pathToFileURL(path.join(delivery,'00_EMPEZAR_AQUI.html')).href);await page.screenshot({path:dir+'/indice-escritorio.png'});
  await page.getByText('Reproducir toma del producto',{exact:true}).first().click();
  const video=page.locator('video').first();const playback=await video.evaluate(async el=>{el.muted=true;await el.play();return {paused:el.paused,readyState:el.readyState,error:el.error?.message||null};});expect(playback.paused).toBe(false);expect(playback.error).toBeNull();await video.evaluate(el=>el.pause());
  await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:dir+'/indice-movil.png'});
  expect(errors).toEqual([]);await fs.writeFile(dir+'/verificacion-entrega.json',JSON.stringify({date:new Date().toISOString(),mainFilter:true,immediateInput:true,delayedFiltering:true,noStaleDelete:true,checkedLocalLinks:links.length,missingLinks:[],localVideo:playback,mobileNoOverflow:true,browserErrors:errors},null,2));
  console.log('Filtro de main, enlaces locales, reproducción WebM e índice móvil: correctos.');
}finally{await browser.close();}
