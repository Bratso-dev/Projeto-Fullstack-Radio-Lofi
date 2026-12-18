import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { favoriteService } from '../services/api';
import { storage } from '../services/storage';
import type { Track } from '../types/radio';
import { useAuth } from './AuthContext';

const STORAGE_KEY = '@lofi_radio:favorites';

interface FavoritesContextType {
  favoriteTracks: Track[];
  isFavorite: (trackId?: number) => boolean;
  toggleFavorite: (track: Track) => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

/** Visitante: favoritos locais. Logado: backend é a fonte da verdade, com cópia local de fallback. */
export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [favoriteTracks, setFavoriteTracks] = useState<Track[]>([]);

  useEffect(() => {
    let alive = true;
    storage.getJSON<Track[]>(STORAGE_KEY, []).then((local) => {
      if (alive) setFavoriteTracks(local);
      if (!isAuthenticated) return;
      favoriteService.getFavorites()
        .then((remote) => alive && setFavoriteTracks(remote))
        .catch((e) => console.error('Erro ao sincronizar favoritos do backend:', e));
    });
    return () => { alive = false; };
  }, [isAuthenticated]);

  useEffect(() => {
    void storage.setJSON(STORAGE_KEY, favoriteTracks);
  }, [favoriteTracks]);

  const isFavorite = useCallback((trackId?: number) => !!trackId && favoriteTracks.some((t) => t.id === trackId), [favoriteTracks]);

  const toggleFavorite = useCallback(async (track: Track) => {
    const applyLocal = (favorited?: boolean) => setFavoriteTracks((prev) => {
      const exists = prev.some((t) => t.id === track.id);
      const next = favorited ?? !exists;
      if (next) return exists ? prev : [...prev, track];
      return prev.filter((t) => t.id !== track.id);
    });

    if (isAuthenticated) {
      try {
        const result = await favoriteService.toggleFavorite(track.id);
        applyLocal(result.is_favorited);
        return;
      } catch (e) {
        console.error('Erro ao alternar favorito no backend:', e);
      }
    }
    applyLocal();
  }, [isAuthenticated]);

  return (
    <FavoritesContext.Provider value={{ favoriteTracks, isFavorite, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites deve ser usado dentro de FavoritesProvider');
  return ctx;
};
