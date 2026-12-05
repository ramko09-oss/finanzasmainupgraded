import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from '../sidan-frontend/node_modules/vite/dist/node/index.js';
import {fileURLToPath} from 'node:url';
test('API de About: dato real tipado y recuperación ante HTTP, JSON y red',async()=>{
  const vite=await createServer({root:fileURLToPath(new URL('../sidan-frontend',import.meta.url)),server:{middlewareMode:true,hmr:false},logLevel:'error'});
  try{
    const {getReferencePost}=await vite.ssrLoadModule('/src/lib/reference.ts');
    const success=await getReferencePost(async(url,options)=>{assert.equal(url,'https://jsonplaceholder.typicode.com/posts/1');assert.equal(options.next.revalidate,3600);return new Response(JSON.stringify({title:'Título de prueba',body:'Contenido'}));});
    assert.deepEqual(success,{ok:true,title:'Título de prueba',body:'Contenido'});
    for(const fetcher of [async()=>new Response('',{status:503}),async()=>new Response('{'),async()=>new Response(JSON.stringify({title:8})),async()=>{throw new Error('offline')}]){
      const result=await getReferencePost(fetcher);assert.equal(result.ok,false);assert.match(result.error,/seguir usando tus finanzas/);
    }
  }finally{await vite.close();}
});
