'use client';
import { useEffect } from 'react';
import { useAppStore } from '../store/appStore';
/** Un canal por árbol, sin reenviar mensajes recibidos ni persistir datos personales. */
export default function PreferenceSync(){
  const theme=useAppStore(s=>s.theme);
  useEffect(()=>{document.documentElement.dataset.theme=theme;},[theme]);
  useEffect(()=>{
    try {
      if(localStorage.getItem('sidaa-app-store')) { void useAppStore.persist.rehydrate(); return; }
      const previous=localStorage.getItem('finanzas_theme');
      useAppStore.getState().setTheme(previous==='dark'||previous==='light'?previous:window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
    } catch { /* El tema de esta sesión sigue funcionando si el almacenamiento está bloqueado. */ }
  },[]);
  useEffect(()=>{
    if(typeof BroadcastChannel==='undefined')return;
    const channel=new BroadcastChannel('sidaa-preferences');let receiving=false;
    const unsubscribe=useAppStore.subscribe((state,previous)=>{
      if(state.theme!==previous.theme&&!receiving)channel.postMessage({type:'THEME_CHANGED',theme:state.theme});
    });
    channel.onmessage=event=>{
      if(event.data?.type==='THEME_CHANGED'&&['light','dark'].includes(event.data.theme)){
        receiving=true;useAppStore.getState().setTheme(event.data.theme);receiving=false;
      }
    };
    return ()=>{unsubscribe();channel.close();};
  },[]);
  return null;
}
