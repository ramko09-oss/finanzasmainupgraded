import { WebSocketServer, WebSocket } from 'ws';
import { randomUUID } from 'node:crypto';
export function validNotice(p) {
  return p && ['id','title','message','createdAt'].every(k=>typeof p[k]==='string'&&p[k].trim().length>0&&p[k].length<=500)
    && !Number.isNaN(Date.parse(p.createdAt)) && ['TRANSACTION_UPDATED','REMINDER'].includes(p.type);
}
/** Un solo servidor; modo laboratorio explícito y limitado a loopback en server.js. */
export function attachRealtime(server, { verifyToken, lab = false, onUnknownUpgrade } = {}) {
  const wss = new WebSocketServer({ noServer: true, maxPayload: 4096 });
  const rooms = new Map();
  const send = (client, data) => { if (client.readyState === WebSocket.OPEN) client.send(JSON.stringify(data)); };
  const leave = client => { const members = rooms.get(client.room); members?.delete(client); if (members?.size === 0) rooms.delete(client.room); };
  const join = (client, room) => { leave(client); if (!rooms.has(room)) rooms.set(room,new Set()); rooms.get(room).add(client); client.room=room; send(client,{event:'room:joined',payload:{room}}); };
  const broadcast = (room, event, payload) => { for(const client of rooms.get(room)||[]) send(client,{event,payload}); };
  const publishUser = userId => broadcast(`user:${userId}`, 'notification:new', {id:randomUUID(),type:'TRANSACTION_UPDATED',title:'Movimientos actualizados',message:'Revisa tu balance: se guardaron cambios en tus movimientos.',createdAt:new Date().toISOString()});
  const upgrade = (req,socket,head) => {
    if (new URL(req.url,'http://localhost').pathname !== '/ws') return onUnknownUpgrade ? onUnknownUpgrade(req,socket,head) : socket.destroy();
    const origin = req.headers.origin;
    let originUrl; try { if(origin) originUrl=new URL(origin); } catch { return socket.destroy(); }
    if (!lab && originUrl && originUrl.host !== req.headers.host) {
      // El servidor de desarrollo separado puede usar otro puerto local.
      const local = process.env.NODE_ENV !== 'production' && ['localhost','127.0.0.1'].includes(originUrl.hostname);
      if (!local) return socket.destroy();
    }
    wss.handleUpgrade(req,socket,head,client=>wss.emit('connection',client));
  };
  server.on('upgrade',upgrade);
  wss.on('connection',client=>{
    client.alive=true; client.count=0; client.window=Date.now();
    client.on('pong',()=>{client.alive=true;});
    const timeout=setTimeout(()=>{if(!client.room) client.close(1008,'Se requiere autenticación o sala');},5000); timeout.unref();
    send(client,{event:'server:ready',payload:{message:'Conexión establecida'}});
    client.on('message',raw=>{
      if(Date.now()-client.window>60000){client.window=Date.now();client.count=0;}
      if(++client.count>60) return client.close(1008,'Límite de mensajes');
      let data; try {data=JSON.parse(raw.toString());} catch {return send(client,{event:'server:error',payload:{message:'JSON inválido'}});}
      if(!data||typeof data!=='object') return send(client,{event:'server:error',payload:{message:'Mensaje inválido'}});
      if(data.action==='authenticate'&&!lab) {
        try { const user=verifyToken(data.token); client.userId=user.id; join(client,`user:${user.id}`); clearTimeout(timeout); }
        catch { client.close(1008,'Credenciales inválidas'); }
        return;
      }
      if(lab&&data.action==='join-room') {
        if(typeof data.room!=='string'||!/^[-a-zA-Z0-9_]{1,50}$/.test(data.room)) return send(client,{event:'server:error',payload:{message:'Sala inválida'}});
        join(client,data.room);clearTimeout(timeout);return;
      }
      if(!client.room) return send(client,{event:'server:error',payload:{message:'Primero debes autenticarte o unirte a una sala'}});
      if(lab&&data.action==='publish-notification') {
        if(!validNotice(data.payload)) return send(client,{event:'server:error',payload:{message:'Notificación inválida'}});
        broadcast(client.room,'notification:new',data.payload);return;
      }
      if(!lab&&data.action==='request-sync') {publishUser(client.userId);return;}
      send(client,{event:'server:error',payload:{message:'Acción no permitida'}});
    });
    client.on('close',()=>{clearTimeout(timeout);leave(client);});
    client.on('error',()=>{leave(client);});
  });
  const heartbeat=setInterval(()=>{for(const c of wss.clients){if(!c.alive){c.terminate();continue;}c.alive=false;c.ping();}},30000);heartbeat.unref();
  const close=()=>{clearInterval(heartbeat);server.off('upgrade',upgrade);for(const c of wss.clients)c.terminate();wss.close();};
  return {publishUser,close,rooms,wss};
}
