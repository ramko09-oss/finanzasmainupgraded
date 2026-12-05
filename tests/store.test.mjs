import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { createServer } from '../sidan-frontend/node_modules/vite/dist/node/index.js';
test('Zustand deduplica, deriva lecturas y no persiste usuario ni avisos',async()=>{
  const saved=globalThis.localStorage;const values=new Map();globalThis.localStorage={getItem:k=>values.get(k)||null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
  globalThis.window={localStorage:globalThis.localStorage,matchMedia:()=>({matches:false})};
  const vite=await createServer({root:fileURLToPath(new URL('../sidan-frontend',import.meta.url)),server:{middlewareMode:true,hmr:false},logLevel:'error'});
  try{
    const {useAppStore:store}=await vite.ssrLoadModule('/src/store/appStore.ts');
    const n={id:'same',title:'Aviso',message:'Balance actualizado',createdAt:'2026-12-04T12:00:00Z',type:'REMINDER',read:false};
    store.getState().addNotification(n);store.getState().addNotification(n);assert.equal(store.getState().notifications.length,1);
    store.getState().markAsRead('same');assert.equal(store.getState().notifications.filter(n=>!n.read).length,0);
    store.getState().setUser({id:8,username:'Aislado'});store.getState().setTheme('dark');
    store.getState().addNotification(n);store.getState().setUser({id:8,username:'Misma cuenta'});assert.equal(store.getState().notifications.length,1);
    store.getState().setUser(null);assert.equal(store.getState().notifications.length,0);
    assert.deepEqual(store.persist.getOptions().partialize(store.getState()),{theme:'dark'});
    store.getState().clearNotifications();assert.equal(store.getState().notifications.length,0);
  }finally{await vite.close();delete globalThis.window;if(saved===undefined)delete globalThis.localStorage;else globalThis.localStorage=saved;}
});
