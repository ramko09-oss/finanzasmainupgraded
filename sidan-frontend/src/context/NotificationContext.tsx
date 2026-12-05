import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Notification } from '../types/notification';
interface NotificationContextValue {
  notifications: Notification[]; unreadCount: number;
  addNotification: (notice: Notification) => void;
  markAsRead: (id: string) => void; clearNotifications: () => void;
}
const NotificationContext=createContext<NotificationContextValue|undefined>(undefined);
export function NotificationProvider({children}:{children:ReactNode}) {
  const [notifications,setNotifications]=useState<Notification[]>([]);
  const addNotification=useCallback((notice:Notification)=>setNotifications(current=>current.some(n=>n.id===notice.id)?current:[notice,...current].slice(0,50)),[]);
  const markAsRead=useCallback((id:string)=>setNotifications(current=>current.map(n=>n.id===id?{...n,read:true}:n)),[]);
  const clearNotifications=useCallback(()=>setNotifications([]),[]);
  const value=useMemo(()=>({notifications,unreadCount:notifications.filter(n=>!n.read).length,addNotification,markAsRead,clearNotifications}),[notifications,addNotification,markAsRead,clearNotifications]);
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}
export function useNotifications() {
  const context=useContext(NotificationContext);
  if(!context) throw new Error('useNotifications debe usarse dentro de NotificationProvider');
  return context;
}
