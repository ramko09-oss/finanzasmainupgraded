import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Notification } from '../types/notification';
export type Theme='light'|'dark';
interface AppState {
  theme:Theme; user:{id:number;username:string}|null; notifications:Notification[];
  setTheme:(theme:Theme)=>void;setUser:(user:AppState['user'])=>void;
  addNotification:(notice:Notification)=>void;markAsRead:(id:string)=>void;clearNotifications:()=>void;
}
export const useAppStore=create<AppState>()(persist((set)=>({
  theme:'light',user:null,notifications:[],
  setTheme:theme=>{if(theme==='dark'||theme==='light')set({theme});},
  setUser:user=>set(s=>({user,notifications:s.user?.id===user?.id?s.notifications:[]})),
  addNotification:notice=>set(s=>s.notifications.some(n=>n.id===notice.id)?s:{notifications:[notice,...s.notifications].slice(0,50)}),
  markAsRead:id=>set(s=>({notifications:s.notifications.map(n=>n.id===id?{...n,read:true}:n)})),
  clearNotifications:()=>set({notifications:[]})
}),{name:'sidaa-app-store',version:1,skipHydration:true,partialize:s=>({theme:s.theme}),
  merge:(persisted,current)=>{const saved=persisted as {theme?:unknown}|undefined;return {...current,theme:saved?.theme==='dark'||saved?.theme==='light'?saved.theme:current.theme};}
}));
