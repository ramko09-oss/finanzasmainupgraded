import { useCallback, useState } from 'react';
export function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>([]);
  const toggleFavorite = useCallback((id: string) => {
    setFavorites(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  }, []);
  return { favorites, toggleFavorite, isFavorite: (id: string) => favorites.includes(id) };
}
