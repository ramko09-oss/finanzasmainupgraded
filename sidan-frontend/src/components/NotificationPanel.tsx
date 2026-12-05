import { useAppStore } from '../store/appStore';
export function NotificationBell(){const unreadCount=useAppStore(s=>s.notifications.filter(n=>!n.read).length);return <button className="btn btn-sm" onClick={()=>{ const panel=document.getElementById('avisos-financieros') as HTMLDetailsElement; panel.open=true; panel.querySelector('h2')?.focus(); }} aria-label={`Notificaciones: ${unreadCount} sin leer`}>Notificaciones ({unreadCount})</button>;}
export default function NotificationPanel(){
  const notifications=useAppStore(s=>s.notifications);const markAsRead=useAppStore(s=>s.markAsRead);const clearNotifications=useAppStore(s=>s.clearNotifications);
  return <details id="avisos-financieros" className="card notification-panel"><summary>Historial de avisos</summary><h2 tabIndex={-1}>Notificaciones</h2>
    <button className="btn btn-sm" onClick={clearNotifications} disabled={!notifications.length}>Limpiar avisos</button>
    {!notifications.length&&<p>No hay avisos nuevos en esta sesión.</p>}
    {notifications.map(n=><article key={n.id}><h3>{n.title}</h3><p>{n.message}</p><time dateTime={n.createdAt}>{new Date(n.createdAt).toLocaleString('es-PE')}</time>{!n.read&&<button className="btn btn-sm" onClick={()=>markAsRead(n.id)}>Marcar como leída</button>}</article>)}
  </details>;
}
