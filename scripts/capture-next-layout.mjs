import {chromium,expect} from '@playwright/test';
const base='http://127.0.0.1:3000',out='docs/integracion-next/evidencias';
const browser=await chromium.launch({channel:'chrome'}),context=await browser.newContext({reducedMotion:'reduce'}),page=await context.newPage();
context.setDefaultTimeout(15000);
try {
  const email=`capturas-${Date.now()}@example.test`,password='isolated-password';
  const registered=await context.request.post(base+'/api/auth/register',{data:{email,password,username:'Cuenta de prueba'}});expect(registered.status()).toBe(201);
  await page.goto(base+'/finanzas');await page.locator('#login-email').fill(email);await page.locator('#login-password').fill(password);await page.locator('#form-login button[type=submit]').click();await page.locator('#app-container').waitFor();
  const token=await page.evaluate(()=>sessionStorage.getItem('finanzas_jwt'));
  expect((await context.request.post(base+'/api/transactions',{headers:{Authorization:`Bearer ${token}`},data:{tipo:'Ingreso',monto:9999999999.99,descripcion:'Importe largo de prueba',fecha:'2026-12-05'}})).status()).toBe(201);
  for(const width of [320,390,768,1440])for(const view of ['dashboard','resumen']) {
    await page.setViewportSize({width,height:900});await page.goto(base+'/finanzas#'+view);
    const canvas=page.locator(view==='resumen'?'#chart-resumen-donut':'#chart-donut');await canvas.waitFor();
    // Chrome puede aplazar el dibujo de canvas fuera de pantalla. Se visita antes de capturar toda la página.
    await canvas.scrollIntoViewIfNeeded();await page.waitForTimeout(1400);
    await page.evaluate(()=>{document.activeElement?.blur();window.scrollTo(0,0);});await page.waitForTimeout(300);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.screenshot({path:`${out}/${view}-${width}.png`,fullPage:true});
  }
  console.log('Ocho capturas completas con los gráficos visibles.');
}finally{await context.close();await browser.close();}
