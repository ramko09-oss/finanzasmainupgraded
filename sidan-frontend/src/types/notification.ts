export interface ExperienceNotificationEvent {
  id: string; title: string; message: string; createdAt: string;
  type: 'TRANSACTION_UPDATED' | 'REMINDER';
}
export interface Notification extends ExperienceNotificationEvent { read: boolean }
export function isNotificationEvent(value: unknown): value is ExperienceNotificationEvent {
  if (!value || typeof value !== 'object') return false;
  const p = value as Record<string, unknown>;
  return ['id','title','message','createdAt'].every(k=>typeof p[k]==='string'&&(p[k] as string).length>0&&(p[k] as string).length<=500)
    && typeof p.createdAt==='string' && !Number.isNaN(Date.parse(p.createdAt))
    && (p.type==='TRANSACTION_UPDATED'||p.type==='REMINDER');
}
