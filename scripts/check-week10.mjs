import { chromium, expect } from '@playwright/test';
import fs from 'node:fs/promises';
const out=process.env.EVIDENCE_DIR||'docs/semana-10/evidencias';await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome'});const context=await browser.newContext({viewport:{width:1366,height:900},recordVideo:{dir:out}});
const pages=await Promise.all([context.newPage(),context.newPage()]);
try {
  for(const page of pages){await page.goto('http://127.0.0.1:3002/');if(await page.locator('#login-email').count()){await page.locator('#login-email').fill('ws@example.test');await page.locator('#login-password').fill('isolated-password');await page.locator('#form-login').evaluate(f=>f.requestSubmit());}await expect(page.getByText('Avisos: conectado',{exact:true})).toBeVisible();}
  await pages[0].getByRole('button',{name:'Sincronizar mis sesiones'}).click();
  for(const page of pages){await expect(page.getByRole('button',{name:'Notificaciones: 1 sin leer',exact:true})).toBeVisible();await page.getByRole('button',{name:'Notificaciones: 1 sin leer',exact:true}).click();await expect(page.locator('.notification-panel article')).toHaveCount(1);}
  await pages[0].getByRole('button',{name:'Marcar como leída'}).click();await expect(pages[0].getByRole('button',{name:'Notificaciones: 0 sin leer'})).toBeVisible();
  for(let i=0;i<2;i++)await pages[i].screenshot({path:`${out}/cliente-${i+1}.png`,fullPage:true});
  await pages[0].getByRole('button',{name:'Limpiar avisos'}).click();await expect(pages[0].locator('.notification-panel article')).toHaveCount(0);
  await fs.writeFile(out+'/pruebas-ui.json',JSON.stringify({date:'2026-12-04',twoClients:true,counter:true,panel:true,read:true,clear:true,scope:'API y WebSocket aislados. Dos pestañas de la misma cuenta.'},null,2));
  for(let i=0;i<2;i++){const video=pages[i].video();await pages[i].close();await video.saveAs(`${out}/cliente-${i+1}.webm`);await video.delete();}
}finally{await context.close();await browser.close();}
console.log('Context + WebSocket + dos clientes: correcto.');
