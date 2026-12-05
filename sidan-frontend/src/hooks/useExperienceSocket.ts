import { useEffect, useState } from 'react';
import { useAppStore } from '../store/appStore';
import { isNotificationEvent } from '../types/notification';
import { getToken } from '../api.js';
type ConnectionState='conectando'|'conectado'|'reconectando'|'desconectado';
export function useExperienceSocket(userId:number) {
  const addNotification=useAppStore(s=>s.addNotification);const clearNotifications=useAppStore(s=>s.clearNotifications);
  const [status,setStatus]=useState<ConnectionState>('conectando');
  const [latest,setLatest]=useState('');
  useEffect(()=>{
    let socket:WebSocket;let disposed=false;let retry:ReturnType<typeof setTimeout>;let attempts=0;let toast:ReturnType<typeof setTimeout>;
    const configured=process.env.NEXT_PUBLIC_WS_URL as string|undefined;
    const lab=Boolean(configured)&&['localhost','127.0.0.1'].includes(window.location.hostname);
    const url=lab?configured!: `${location.protocol==='https:'?'wss':'ws'}://${location.host}/ws`;
    const connect=()=>{
      setStatus(attempts?'reconectando':'conectando');socket=new WebSocket(url);
      socket.onopen=()=>socket.send(JSON.stringify(lab?{action:'join-room',room:process.env.NEXT_PUBLIC_WS_ROOM||'finanzas'}:{action:'authenticate',token:getToken()}));
      socket.onmessage=message=>{
        try {
          const data=JSON.parse(message.data);
          if(data.event==='room:joined'){attempts=0;setStatus('conectado');return;}
          if(data.event!=='notification:new'||!isNotificationEvent(data.payload))return;
          addNotification({...data.payload,read:false});setLatest(data.payload.title);clearTimeout(toast);toast=setTimeout(()=>setLatest(''),5000);
          window.dispatchEvent(new Event('finanzas:remote-change'));
        }catch { /* Un mensaje ajeno al contrato no modifica el estado. */ }
      };
      socket.onerror=()=>setStatus('desconectado');
      socket.onclose=event=>{if(disposed)return;setStatus('desconectado');if(event.code!==1008)retry=setTimeout(connect,Math.min(30000,1000*2**attempts++));};
    };
    const requestSync=()=>{if(socket?.readyState===WebSocket.OPEN)socket.send(JSON.stringify(lab?{action:'publish-notification',payload:{id:crypto.randomUUID(),title:'Revisión solicitada',message:'Revisa los movimientos de tu equipo.',createdAt:new Date().toISOString(),type:'REMINDER'}}:{action:'request-sync'}));};
    clearNotifications();connect();window.addEventListener('finanzas:request-sync',requestSync);
    return ()=>{disposed=true;clearTimeout(retry);clearTimeout(toast);socket.onclose=null;socket.close();window.removeEventListener('finanzas:request-sync',requestSync);clearNotifications();};
  },[userId,addNotification,clearNotifications]);
  return {status,latest};
}
