import {chromium,expect} from '@playwright/test';
import fs from 'node:fs/promises';
const out='docs/semana-12/evidencias';
const backend=await fs.readFile('tools/react-inspector/node_modules/react-devtools-inline/dist/backend.js','utf8');
const react=await fs.readFile('tools/react-inspector/node_modules/react/cjs/react.development.js','utf8');
const instrument=`if(location.port==='3004'&&window.parent!==window){const reactModule={exports:{}};(function(module,exports,process){${react}\n})(reactModule,reactModule.exports,{env:{NODE_ENV:'development'}});const require=name=>{if(name==='react')return reactModule.exports;throw Error(name)};const module={exports:{}};const exports=module.exports;${backend}\nmodule.exports.initialize(window);window.addEventListener('message',event=>{if(event.source===parent&&event.origin==='http://127.0.0.1:5174'&&event.data?.type==='sidaa:activate-inspector')module.exports.activate(window);});}`;
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const context=await browser.newContext({viewport:{width:1920,height:1080},acceptDownloads:true});
await context.addInitScript({content:instrument});const page=await context.newPage();page.setDefaultTimeout(15000);
try{
  await page.goto('http://127.0.0.1:5174/?next');
  const frame=page.frameLocator('#application');await expect(frame.getByRole('button',{name:'Agregar a favoritos',exact:true})).toBeVisible();
  const search=page.locator('[data-testname="ComponentSearchInput-Input"]');await search.fill('FavoriteButton');await search.press('Enter');
  await expect(page.locator('[data-testname="ComponentTreeListItem"]').filter({hasText:'FavoriteButton'})).toBeVisible();
  await page.locator('[data-testname="ComponentTreeListItem"]').filter({hasText:'FavoriteButton'}).click();
  await page.screenshot({path:out+'/devtools-components.png'});console.log('Components registrado');
  await page.getByText('Profiler',{exact:true}).click();
  const record=page.locator('[data-testname="ProfilerToggleButton"]');await expect(record).toBeEnabled();await record.click({force:true});console.log('Grabación iniciada');
  await frame.getByRole('button',{name:'Agregar a favoritos',exact:true}).click({force:true});console.log('Favorito activado');
  await expect(frame.getByRole('button',{name:'Quitar de favoritos',exact:true})).toHaveAttribute('aria-pressed','true');
  await frame.getByRole('button',{name:'Quitar de favoritos',exact:true}).click({force:true});console.log('Favorito desactivado');
  await record.click({force:true});await page.waitForTimeout(800);
  const text=await page.locator('body').innerText();await fs.writeFile(out+'/profiler-observado.txt',text);await page.screenshot({path:out+'/devtools-profiler.png'});
  const exportButton=page.getByRole('button',{name:/export/i});console.log('Botones de exportación',await exportButton.count());
  await fs.writeFile(out+'/profiler-controles.json',JSON.stringify(await page.locator('button').evaluateAll(bs=>bs.map(b=>({text:b.textContent,title:b.title,aria:b.getAttribute('aria-label'),test:b.getAttribute('data-testname'),disabled:b.disabled}))),null,2));
  console.log(text.slice(-4000));
}catch(error){await page.screenshot({path:out+'/inspeccion-diagnostico.png'});console.error(error);process.exitCode=1;}
finally{await context.close();await browser.close();}
