import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Notification } from '../types/notification';
export type Theme='light'|'dark';
interface AppState {
  theme:Theme; user:{id:number;username:string}|null; notifications:Notification[];
  setTheme:(theme:Theme)=>void;setUser:(user:AppState['user'])=>void;
  addNotification:(notice:Notification)=>void;markAsRead:(id:string)=>void;clearNotifications:()=>void;
}
function initialTheme():Theme {
  if(typeof window==='undefined')return 'light';
  let old:string|null=null;try{old=localStorage.getItem('finanzas_theme');}catch{/* Preferencia del sistema si el almacenamiento está bloqueado. */}
  return old==='dark'||old==='light'?old:window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light';
}
export const useAppStore=create<AppState>()(persist((set)=>({
  theme:initialTheme(),user:null,notifications:[],
  setTheme:theme=>{if(theme==='dark'||theme==='light')set({theme});},
  setUser:user=>set({user}),
  addNotification:notice=>set(s=>s.notifications.some(n=>n.id===notice.id)?s:{notifications:[notice,...s.notifications].slice(0,50)}),
  markAsRead:id=>set(s=>({notifications:s.notifications.map(n=>n.id===id?{...n,read:true}:n)})),
  clearNotifications:()=>set({notifications:[]})
}),{name:'sidaa-app-store',version:1,partialize:s=>({theme:s.theme}),
  merge:(persisted,current)=>{const saved=persisted as {theme?:unknown}|undefined;return {...current,theme:saved?.theme==='dark'||saved?.theme==='light'?saved.theme:current.theme};}
}));
