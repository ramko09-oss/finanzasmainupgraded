import test from 'node:test';
import assert from 'node:assert/strict';
import express from '../backend/node_modules/express/index.js';
import {createNextFrontend} from '../backend/nextFrontend.js';
test('Express sirve las rutas Next y conserva los enlaces anteriores',async()=>{
  const app=express();app.use('/api',(_req,res)=>res.status(404).json({error:'Ruta no encontrada'}));
  const frontend=await createNextFrontend();app.all('*',frontend.handle);
  const server=app.listen(0,'127.0.0.1');await new Promise(resolve=>server.once('listening',resolve));
  const base=`http://127.0.0.1:${server.address().port}`;
  try {
    for(const route of ['/','/about','/finanzas']) {
      const response=await fetch(base+route);assert.equal(response.status,200);
      const html=await response.text();assert.match(html,/_next\/static/);assert.match(html,/site-header/);assert.match(html,/site-footer/);
      assert.doesNotMatch(html,/js\/app.js|Panel ampliado|react-dashboard-root/);
    }
    for(const route of ['/react','/react/historial']) {
      const response=await fetch(base+route,{redirect:'manual'});assert.equal(response.status,308);assert.equal(response.headers.get('location'),'/finanzas');
    }
    assert.equal((await fetch(base+'/img/sidaa-logo.png')).status,200);
    for(const route of ['/api/no-existe','/js/app.js','/ruta-inexistente'])assert.equal((await fetch(base+route)).status,404);
  } finally { await new Promise(resolve=>server.close(resolve));await frontend.close(); }
});
