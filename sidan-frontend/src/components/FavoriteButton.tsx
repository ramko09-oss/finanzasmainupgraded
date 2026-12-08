'use client';
import { useFavorites } from '../hooks/useFavorites';
export default function FavoriteButton({ id }: { id: string }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(id);
  return <button className="btn" type="button" aria-pressed={active} onClick={() => toggleFavorite(id)}>
    {active ? 'Quitar de favoritos' : 'Agregar a favoritos'}
  </button>;
}
