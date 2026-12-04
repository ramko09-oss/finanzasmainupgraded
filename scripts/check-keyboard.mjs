import { chromium, expect } from '@playwright/test';
import fs from 'node:fs/promises';
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({viewport:{width:1440,height:1000}});
const page = await context.newPage();
const records = [];
const base = 'http://127.0.0.1:3002';
const out = 'docs/mejoras-prioritarias/evidencias';
async function tabTo(selector, limit = 100) {
  for (let i=0;i<limit;i++) {
    await page.keyboard.press('Tab');
    if (await page.locator(selector).evaluate(e=>e===document.activeElement)) {
      const outline = await page.locator(selector).evaluate(e=>getComputedStyle(e).outlineStyle);
      expect(outline).not.toBe('none');
      records.push({action:'Tab',target:selector,focusVisible:true}); return;
    }
  }
  throw new Error(`Teclado no alcanzó ${selector}`);
}
await page.goto(base); await page.locator('#login-email').waitFor();
await tabTo('.skip-link'); await page.keyboard.press('Enter');
await expect(page.locator('main')).toBeFocused();
await tabTo('#login-email'); await page.keyboard.type('teclado@example.test');
await tabTo('#login-password'); await page.keyboard.type('isolated-password');
await page.keyboard.press('Enter'); await page.locator('#app-container').waitFor();
await tabTo('.sidebar a[href="#registrar"]'); await page.keyboard.press('Enter');
await page.locator('#tx-monto').waitFor();
await tabTo('#tx-monto'); await page.keyboard.type('150');
await tabTo('#tx-desc'); await page.keyboard.type('Registro con teclado');
await page.keyboard.press('Enter'); await expect(page).toHaveURL(/#analitica$/);
records.push({action:'Formulario de transacción completo con Tab y Enter',result:'registrado'});
await page.goto(base+'/#historial'); await page.locator('#historial-search').waitFor();
await tabTo('#historial-search'); await page.keyboard.type('Registro con teclado');
await expect(page.locator('tbody')).toContainText('Registro con teclado');
await page.keyboard.press('Control+A'); await page.keyboard.press('Backspace');
records.push({action:'Filtro de texto con teclado',result:'filtrado y restaurado'});
await page.screenshot({path:out+'/teclado-filtros.png',fullPage:true});
// Valores grandes solo en el servidor aislado. Nunca se insertan en producción.
await context.request.post(base+'/test/rows',{data:[
  {id:91,tipo:'Ingreso',monto:'9999999999.99',descripcion:'Importe largo aislado',fecha:new Date().toISOString().slice(0,10)},
  {id:92,tipo:'Gasto',monto:'1234567890.12',descripcion:'Importe largo aislado',fecha:new Date().toISOString().slice(0,10)}
]});
for(const width of [320,390,768,1440]) {
  await page.setViewportSize({width,height:1000});
  for(const route of ['dashboard','resumen']) {
    await page.goto(base+'/#'+route); await page.locator('.metric-value').first().waitFor();
    await page.waitForTimeout(1000);
    const measures=await page.locator('.metric-value').evaluateAll(elements=>elements.map(el=>({text:el.textContent,width:el.clientWidth,scrollWidth:el.scrollWidth,height:el.clientHeight,scrollHeight:el.scrollHeight})));
    for(const value of measures) {expect(value.scrollWidth).toBeLessThanOrEqual(value.width+1);expect(value.scrollHeight).toBeLessThanOrEqual(value.height+1);}
    console.log(route,width,await page.locator('body *').evaluateAll(es=>es.filter(e=>e.getBoundingClientRect().right>innerWidth+2&&getComputedStyle(e).position!=='fixed').map(e=>[e.tagName,e.className,e.id,Math.round(e.getBoundingClientRect().right)]).slice(0,12)));
    await page.screenshot({path:`${out}/importes-${route}-${width}.png`,fullPage:true});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    records.push({view:route,width,values:measures});
    await page.screenshot({path:`${out}/importes-${route}-${width}.png`,fullPage:true});
  }
}
await fs.writeFile(out+'/teclado-importes.json',JSON.stringify(records,null,2));
await browser.close(); console.log('Teclado y 8 escenarios de valores largos: correctos.');
