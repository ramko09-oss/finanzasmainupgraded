import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
const delivery='C:/Users/Shun/Downloads/Entregables_SIDAA_Semanas_09_a_12';
const links=[];
async function scan(dir){for(const item of await fs.readdir(dir,{withFileTypes:true})) {
  const file=path.join(dir,item.name);if(item.isDirectory()){await scan(file);continue;}
  if(!item.name.endsWith('.html')||item.name.includes('.report.'))continue;
  const html=await fs.readFile(file,'utf8');
  for(const match of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    if(/^(https?:|data:|#)/.test(match[1]))continue;
    const url=new URL(match[1],pathToFileURL(file));await fs.access(fileURLToPath(url));links.push(url.href);
  }
}}
await scan(delivery);
const browser=await chromium.launch({channel:'chrome'}),page=await browser.newPage({viewport:{width:1366,height:900}});
try{
  await page.goto(pathToFileURL(path.join(delivery,'00_EMPEZAR_AQUI.html')).href);
  await page.screenshot({path:'docs/integracion-next/evidencias/indice-escritorio.png'});
  await page.getByText('Reproducir toma del producto',{exact:true}).first().click();
  const video=page.locator('video').first();const playback=await video.evaluate(async el=>{el.muted=true;await el.play();return {paused:el.paused,readyState:el.readyState,error:el.error?.message||null};});expect(playback.paused).toBe(false);expect(playback.error).toBeNull();await video.evaluate(el=>el.pause());
  await page.setViewportSize({width:390,height:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:'docs/integracion-next/evidencias/indice-movil.png'});
  await fs.writeFile('docs/integracion-next/evidencias/paquete.json',JSON.stringify({date:new Date().toISOString(),checkedLocalLinks:links.length,missingLinks:[],localVideo:playback,mobileNoOverflow:true},null,2));
  console.log(`${links.length} enlaces locales válidos; video e índice móvil correctos.`);
}finally{await browser.close();}
