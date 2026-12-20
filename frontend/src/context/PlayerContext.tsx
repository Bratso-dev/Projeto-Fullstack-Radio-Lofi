import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { historyService, radioService } from '../services/api';
import { session } from '../services/storage';
import type { Station, Track } from '../types/radio';

interface PlayerContextType {
  currentStation: Station | null;
  currentTrack: Track | null;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  isLoading: boolean;
  volume: number;
  isMuted: boolean;
  playTrack: (track: Track) => void;
  togglePlay: () => void;
  setStation: (station: Station) => void;
  setVolumeLevel: (vol: number) => void;
  toggleMute: () => void;
  seekTo: (time: number) => void;
}

const PlayerContext = createContext<PlayerContextType | undefined>(undefined);

/**
 * A rádio é "ao vivo": o backend diz qual faixa toca e em que segundo.
 * Ao trocar de estação ou terminar uma faixa, ressincronizamos com /now-playing.
 */
export const PlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const player = useAudioPlayer(null, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);

  const [currentStation, setCurrentStation] = useState<Station | null>(null);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [wantsToPlay, setWantsToPlay] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const stationRef = useRef<Station | null>(null);
  const requestIdRef = useRef(0);
  const recordedTrackId = useRef<number | null>(null);

  useEffect(() => {
    setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: true, interruptionMode: 'doNotMix' }).catch(() => {});
  }, []);

  useEffect(() => {
    player.volume = volume;
  }, [player, volume]);

  useEffect(() => {
    player.muted = isMuted;
  }, [player, isMuted]);

  const load = useCallback((track: Track, offset: number, autoplay: boolean) => {
    player.replace({ uri: track.audio_url });
    if (offset > 0) player.seekTo(offset).catch(() => {});
    if (autoplay) player.play();
  }, [player]);

  const syncNowPlaying = useCallback(async (autoplay: boolean) => {
    const station = stationRef.current;
    if (!station) return;
    const requestId = ++requestIdRef.current;
    setIsSyncing(true);
    try {
      const now = await radioService.getNowPlaying(station.slug);
      if (requestId !== requestIdRef.current) return;
      setCurrentStation(now.station);
      setCurrentTrack(now.track);
      load(now.track, now.offset_seconds, autoplay);
    } catch (error) {
      console.error('Erro ao sincronizar o estado da rádio:', error);
      if (requestId === requestIdRef.current) setWantsToPlay(false);
    } finally {
      if (requestId === requestIdRef.current) setIsSyncing(false);
    }
  }, [load]);

  // Fim da faixa: pergunta ao worker qual é a próxima.
  useEffect(() => {
    if (status.didJustFinish && wantsToPlay) void syncNowPlaying(true);
  }, [status.didJustFinish, wantsToPlay, syncNowPlaying]);

  // Registra no histórico uma vez por faixa, só para usuários logados.
  useEffect(() => {
    if (!status.playing || !currentTrack || recordedTrackId.current === currentTrack.id) return;
    recordedTrackId.current = currentTrack.id;
    if (session.getToken()) {
      historyService.recordPlay(currentTrack.id).catch((e) => console.error('Erro ao registrar histórico:', e));
    }
  }, [status.playing, currentTrack]);

  const setStation = useCallback((station: Station) => {
    stationRef.current = station;
    setCurrentStation(station);
    setCurrentTrack(null);
    setWantsToPlay(true);
    player.pause();
    void syncNowPlaying(true);
  }, [player, syncNowPlaying]);

  const playTrack = useCallback((track: Track) => {
    requestIdRef.current++;
    setCurrentTrack(track);
    setWantsToPlay(true);
    load(track, 0, true);
  }, [load]);

  const togglePlay = useCallback(() => {
    if (!currentTrack) return;
    if (status.playing || wantsToPlay) {
      setWantsToPlay(false);
      player.pause();
      recordedTrackId.current = null;
      return;
    }
    // Voltar a tocar uma rádio ao vivo = ressincronizar com o "agora".
    setWantsToPlay(true);
    if (stationRef.current) void syncNowPlaying(true);
    else player.play();
  }, [currentTrack, status.playing, wantsToPlay, player, syncNowPlaying]);

  const setVolumeLevel = useCallback((vol: number) => {
    const clamped = Math.max(0, Math.min(1, vol));
    setVolume(clamped);
    if (clamped > 0) setIsMuted(false);
  }, []);

  const toggleMute = useCallback(() => setIsMuted((m) => !m), []);

  const seekTo = useCallback((time: number) => {
    player.seekTo(Math.max(0, time)).catch(() => {});
  }, [player]);

  const isPlaying = wantsToPlay && (status.playing || isSyncing || status.isBuffering);
  const isLoading = wantsToPlay && (isSyncing || status.isBuffering || (!status.playing && !status.isLoaded));

  return (
    <PlayerContext.Provider value={{
      currentStation,
      currentTrack,
      currentTime: status.currentTime || 0,
      duration: status.duration || currentTrack?.duration_seconds || 0,
      isPlaying,
      isLoading,
      volume,
      isMuted,
      playTrack,
      togglePlay,
      setStation,
      setVolumeLevel,
      toggleMute,
      seekTo,
    }}>
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer deve ser usado dentro de um PlayerProvider');
  return ctx;
};
