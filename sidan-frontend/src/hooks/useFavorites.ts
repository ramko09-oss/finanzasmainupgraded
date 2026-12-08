import { useSyncExternalStore } from 'react';

// Only public tool identifiers are kept for the lifetime of this browser tab.
const key = 'sidaa-favorite-tools';
const event = 'sidaa:favorite-tools';
let memory = '';
function snapshot() {
  try { return window.sessionStorage.getItem(key) ?? ''; } catch { return memory; }
}
function subscribe(notify: () => void) {
  window.addEventListener(event, notify);
  return () => window.removeEventListener(event, notify);
}
function toggleFavorite(id: string) {
  const current = snapshot().split(',').filter(Boolean);
  memory = (current.includes(id) ? current.filter(value => value !== id) : [...current, id]).join(',');
  try { window.sessionStorage.setItem(key, memory); } catch { /* Keep shortcuts available in memory. */ }
  window.dispatchEvent(new Event(event));
}
export function useFavorites() {
  const stored = useSyncExternalStore(subscribe, snapshot, () => '');
  const favorites = stored.split(',').filter(Boolean);
  return { favorites, toggleFavorite, isFavorite: (id: string) => favorites.includes(id) };
}
