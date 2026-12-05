import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { WebSocket } from '../server/node_modules/ws/wrapper.mjs';
import { attachRealtime } from '../server/realtime.js';
async function setup(t, options) {
  const server=createServer();const realtime=attachRealtime(server,options);
  server.listen(0,'127.0.0.1');await once(server,'listening');
  t.after(()=>{realtime.close();server.close();});
  const connect=async()=>{
    const ws=new WebSocket(`ws://127.0.0.1:${server.address().port}/ws`);ws.messages=[];
    ws.on('message',raw=>ws.messages.push(JSON.parse(raw.toString())));
    await once(ws,'open');return ws;
  };
  return {realtime,connect};
}
async function until(check) {for(let i=0;i<100;i++){if(check())return;await new Promise(r=>setTimeout(r,10));}throw new Error('Evento no recibido');}
const send=(ws,data)=>ws.send(JSON.stringify(data));
const notice={id:'n1',title:'Revisión',message:'Revisa el balance',createdAt:'2026-12-04T12:00:00.000Z',type:'REMINDER'};
test('WebSocket: dos clientes, salas separadas, validación y limpieza',async t=>{
  const {realtime,connect}=await setup(t,{lab:true});
  const [a,b,c]=await Promise.all([connect(),connect(),connect()]);
  send(a,{action:'join-room',room:'equipo-a'});send(b,{action:'join-room',room:'equipo-a'});send(c,{action:'join-room',room:'equipo-b'});
  await until(()=>realtime.rooms.get('equipo-a')?.size===2&&realtime.rooms.get('equipo-b')?.size===1);
  send(a,{action:'publish-notification',payload:notice});
  await until(()=>b.messages.some(m=>m.event==='notification:new'));
  assert.equal(a.messages.filter(m=>m.event==='notification:new').length,1);
  assert.equal(c.messages.filter(m=>m.event==='notification:new').length,0);
  a.send('{invalid');send(a,{action:'publish-notification',payload:{id:'incompleto'}});
  await until(()=>a.messages.filter(m=>m.event==='server:error').length===2);
  assert.equal(b.messages.filter(m=>m.event==='notification:new').length,1);
  send(b,{action:'join-room',room:'equipo-b'});await until(()=>realtime.rooms.get('equipo-a')?.size===1);
  b.close();c.close();await until(()=>!realtime.rooms.has('equipo-b'));
  a.close();await until(()=>realtime.rooms.size===0);
});
test('WebSocket producción: identidad decide sala y bloquea publicación arbitraria',async t=>{
  const {realtime,connect}=await setup(t,{verifyToken:token=>{if(!['A','B'].includes(token))throw new Error('Inválido');return{id:token==='A'?1:2};}});
  const [a,b,bad]=await Promise.all([connect(),connect(),connect()]);
  send(a,{action:'authenticate',token:'A'});send(b,{action:'authenticate',token:'B'});
  send(bad,{action:'authenticate',token:'bad'});await once(bad,'close');
  await until(()=>realtime.rooms.size===2);
  send(a,{action:'join-room',room:'user:2'});send(a,{action:'publish-notification',payload:notice});
  await until(()=>a.messages.filter(m=>m.event==='server:error').length===2);
  realtime.publishUser(1);await until(()=>a.messages.some(m=>m.event==='notification:new'));
  assert.equal(b.messages.filter(m=>m.event==='notification:new').length,0);
  send(a,{action:'request-sync'});await until(()=>a.messages.filter(m=>m.event==='notification:new').length===2);
});
