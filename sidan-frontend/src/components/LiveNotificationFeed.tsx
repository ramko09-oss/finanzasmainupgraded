import { useExperienceSocket } from '../hooks/useExperienceSocket';
export default function LiveNotificationFeed({userId}:{userId:number}) {
  const {status,latest}=useExperienceSocket(userId);
  return <div className="realtime-status"><span role="status">Avisos: {status}</span><button className="btn btn-sm" disabled={status!=='conectado'} onClick={()=>window.dispatchEvent(new Event('finanzas:request-sync'))}>Sincronizar mis sesiones</button><span className={latest?'realtime-toast':''} aria-live="polite">{latest}</span></div>;
}
