import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Heart, ListMusic, Maximize2, Menu, Minimize2, Music2, Pause, Play, Radio, RotateCw, Volume2, VolumeX } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, Platform, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AudioVisualizer } from '../components/AudioVisualizer';
import { MenuSheet } from '../components/MenuSheet';
import { Tap } from '../components/Pressable';
import { TrackSheet, TrackTab } from '../components/TrackSheet';
import { VolumeBar } from '../components/VolumeBar';
import { useFavorites } from '../context/FavoritesContext';
import { usePlayer } from '../context/PlayerContext';
import { mediaUrl, radioService } from '../services/api';
import { colors, fonts, R2_BACKGROUNDS, radius, space, withAlpha } from '../theme/tokens';
import type { Station } from '../types/radio';

export const RadioScreen: React.FC = () => {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= 768;

  const player = usePlayer();
  const { currentStation, currentTrack, isPlaying, isLoading, volume, isMuted } = player;
  const { isFavorite, toggleFavorite } = useFavorites();

  const [stations, setStations] = useState<Station[]>([]);
  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [menuOpen, setMenuOpen] = useState(false);
  const [tracksTab, setTracksTab] = useState<TrackTab | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const overlay = useRef(new Animated.Value(1)).current;
  const [overlayGone, setOverlayGone] = useState(false);

  const fetchStations = useCallback(async () => {
    setLoadState('loading');
    try {
      const data = await radioService.getStations();
      setStations(data);
      setLoadState('ready');
      if (data.length > 0) player.setStation(data[0]);
    } catch (e) {
      console.error('Erro ao buscar estações:', e);
      setLoadState('error');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { void fetchStations(); }, [fetchStations]);

  useEffect(() => {
    if (loadState === 'loading') return;
    Animated.timing(overlay, { toValue: 0, duration: 600, delay: 300, easing: Easing.out(Easing.exp), useNativeDriver: true })
      .start(() => setOverlayGone(true));
  }, [loadState, overlay]);

  const toggleFullscreen = () => {
    if (Platform.OS !== 'web') return;
    if (!document.fullscreenElement) document.documentElement.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    else document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
  };

  const accent = currentStation?.theme_color || colors.cyan;
  const fav = isFavorite(currentTrack?.id);
  const tracksButton = (
    <IconButton label="Ver faixas" onPress={() => setTracksTab('station')}>
      <ListMusic size={22} color={colors.text} />
    </IconButton>
  );

  return (
    <View style={styles.root}>
      {/* Cena da estação: o GIF é o protagonista, a interface recua. */}
      {currentStation?.background_url ? (
        <Image
          source={mediaUrl(currentStation.background_url)}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={700}
          accessibilityLabel={`Cena da estação ${currentStation.name}`}
        />
      ) : null}
      {Platform.OS === 'web' && <View style={styles.scanlines} pointerEvents="none" />}
      <LinearGradient colors={['rgba(10,8,32,0.85)', 'rgba(10,8,32,0)']} style={[styles.scrimTop, { height: 180 + insets.top }]} pointerEvents="none" />
      <LinearGradient colors={['rgba(10,8,32,0)', 'rgba(10,8,32,0.92)']} style={styles.scrimBottom} pointerEvents="none" />

      {/* Topo */}
      <View style={[styles.top, { paddingTop: insets.top + space.md }]}>
        <View style={styles.brandRow}>
          <View style={styles.brand}>
            <View style={[styles.logo, { backgroundColor: accent }]}>
              <Radio size={18} color={colors.night} strokeWidth={2.5} />
            </View>
            <Text style={styles.brandText} accessibilityRole="header">LO-FI RADIO</Text>
          </View>
          <View style={styles.topActions}>
            {Platform.OS === 'web' && wide && (
              <IconButton label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'} onPress={toggleFullscreen}>
                {isFullscreen ? <Minimize2 size={20} color={colors.text} /> : <Maximize2 size={20} color={colors.text} />}
              </IconButton>
            )}
            <IconButton label="Abrir menu" onPress={() => setMenuOpen(true)}>
              <Menu size={22} color={colors.text} />
            </IconButton>
          </View>
        </View>

        {loadState === 'error' ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>Não conseguimos sintonizar as estações.</Text>
            <Tap onPress={fetchStations} style={styles.retry}>
              <RotateCw size={16} color={colors.night} />
              <Text style={styles.retryText}>Tentar de novo</Text>
            </Tap>
          </View>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.stations}>
            {stations.map((s) => {
              const active = currentStation?.id === s.id;
              return (
                <Tap
                  key={s.id}
                  onPress={() => !active && player.setStation(s)}
                  accessibilityLabel={`Estação ${s.name}`}
                  accessibilityState={{ selected: active }}
                  style={({ hovered }) => [
                    styles.chip,
                    hovered && !active && { borderColor: colors.lineStrong, backgroundColor: 'rgba(30,24,80,0.92)' },
                    active && { borderColor: s.theme_color, backgroundColor: withAlpha(s.theme_color, 0.18) },
                  ]}
                >
                  {active && <View style={[styles.dot, { backgroundColor: s.theme_color }]} />}
                  <Text style={[styles.chipText, active && { color: colors.text }]} numberOfLines={1}>{s.name}</Text>
                </Tap>
              );
            })}
          </ScrollView>
        )}
      </View>

      {/* Base: ondas + player */}
      <View style={[styles.bottom, { paddingBottom: insets.bottom + space.md }]}>
        <View style={styles.vizWrap}>
          <AudioVisualizer isPlaying={isPlaying && !isLoading} color={accent} stationSlug={currentStation?.slug} barCount={wide ? 72 : 36} />
        </View>

        <View style={[styles.panel, wide && styles.panelWide, { borderColor: withAlpha(accent, 0.22) }]}>
          <LinearGradient
            colors={['transparent', accent, colors.pink, 'transparent']}
            locations={[0, 0.35, 0.65, 1]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={styles.panelEdge}
            pointerEvents="none"
          />
          <View style={[styles.nowPlaying, wide && styles.slotStart]}>
            <View style={[styles.cover, { borderColor: withAlpha(accent, 0.55), shadowColor: accent }]}>
              {currentTrack?.artist?.avatar_url
                ? <Image source={mediaUrl(currentTrack.artist.avatar_url)} style={StyleSheet.absoluteFill} contentFit="cover" />
                : <Music2 size={22} color={colors.textFaint} />}
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <View style={styles.liveRow}>
                <View style={[styles.liveBadge, { backgroundColor: withAlpha(isPlaying ? colors.pink : colors.textFaint, 0.16) }]}>
                  <View style={[styles.liveDot, { backgroundColor: isPlaying ? colors.pink : colors.textFaint }]} />
                  <Text style={[styles.liveBadgeText, { color: isPlaying ? colors.pink : colors.textMuted }]}>
                    {isPlaying ? 'AO VIVO' : 'PAUSADO'}
                  </Text>
                </View>
                {currentStation ? <Text style={styles.liveText} numberOfLines={1}>{currentStation.name}</Text> : null}
              </View>
              <Text style={styles.trackTitle} numberOfLines={1}>{currentTrack?.title ?? 'Sintonizando…'}</Text>
              <Text style={styles.trackArtist} numberOfLines={1}>{currentTrack?.artist?.name ?? 'Lo-Fi Radio'}</Text>
            </View>
            <IconButton
              label={fav ? 'Remover dos favoritos' : 'Favoritar faixa'}
              onPress={() => currentTrack && toggleFavorite(currentTrack)}
              disabled={!currentTrack}
            >
              <Heart size={22} color={fav ? colors.pink : colors.textMuted} fill={fav ? colors.pink : 'transparent'} />
            </IconButton>
          </View>

          <View style={[styles.controls, wide ? styles.controlsWide : styles.controlsStacked]}>
            {!wide && <View style={styles.slotStart}>{tracksButton}</View>}

            <Tap
              onPress={player.togglePlay}
              disabled={!currentTrack && !isLoading}
              accessibilityLabel={isPlaying ? 'Pausar' : 'Tocar'}
              style={({ hovered }) => [styles.play, { shadowColor: accent, borderColor: withAlpha(accent, 0.3) }, hovered && { transform: [{ scale: 1.05 }] }]}
            >
              <LinearGradient colors={[accent, colors.pink]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.playFill} pointerEvents="none" />
              <View style={styles.playIcon} pointerEvents="none">
                {isLoading
                  ? <ActivityIndicator color={colors.night} />
                  : isPlaying
                    ? <Pause size={28} color={colors.night} fill={colors.night} />
                    : <Play size={28} color={colors.night} fill={colors.night} style={{ marginLeft: 3 }} />}
              </View>
            </Tap>

            <View style={[styles.slotEnd, styles.volume]}>
              {wide && tracksButton}
              <IconButton label={isMuted ? 'Ativar som' : 'Silenciar'} onPress={player.toggleMute}>
                {isMuted || volume === 0 ? <VolumeX size={22} color={colors.textMuted} /> : <Volume2 size={22} color={colors.text} />}
              </IconButton>
              {Platform.OS === 'web' && (
                <View style={{ width: wide ? 120 : 72 }}>
                  <VolumeBar value={isMuted ? 0 : volume} color={accent} onChange={player.setVolumeLevel} />
                </View>
              )}
            </View>
          </View>
        </View>
      </View>

      {!overlayGone && (
        <Animated.View pointerEvents={loadState === 'loading' ? 'auto' : 'none'} style={[styles.overlay, { opacity: overlay }]}>
          <Image source={`${R2_BACKGROUNDS}/vaporwave-loading-ANIMATION.gif`} style={styles.overlayGif} contentFit="cover" accessibilityLabel="Carregando" />
          <Text style={styles.overlayText}>Sintonizando batidas…</Text>
        </Animated.View>
      )}

      <MenuSheet visible={menuOpen} onClose={() => setMenuOpen(false)} onOpenFavorites={() => setTracksTab('favorites')} />
      <TrackSheet visible={tracksTab !== null} initialTab={tracksTab ?? 'station'} onClose={() => setTracksTab(null)} />
    </View>
  );
};

const IconButton: React.FC<{ label: string; onPress: () => void; disabled?: boolean; children: React.ReactNode }> = ({ label, onPress, disabled, children }) => (
  <Tap
    onPress={onPress}
    disabled={disabled}
    accessibilityLabel={label}
    hitSlop={4}
    style={({ hovered }) => [styles.iconBtn, hovered && { backgroundColor: 'rgba(244,240,255,0.1)' }]}
  >
    {children}
  </Tap>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night, overflow: 'hidden' },
  scrimTop: { position: 'absolute', top: 0, left: 0, right: 0 },
  scrimBottom: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '55%' },

  top: { paddingHorizontal: space.lg, gap: space.md },
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  brand: { flexDirection: 'row', alignItems: 'center', gap: space.sm + 2 },
  logo: { width: 34, height: 34, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  brandText: { fontFamily: fonts.pixel, fontSize: 30, lineHeight: 32, color: colors.text, letterSpacing: 1 },
  topActions: { flexDirection: 'row', gap: space.xs },

  stations: { gap: space.sm, paddingRight: space.lg },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: space.sm,
    paddingHorizontal: space.md + 2, height: 38, borderRadius: radius.pill,
    borderWidth: 1, borderColor: colors.line, backgroundColor: 'rgba(21,17,58,0.85)',
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  chipText: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted, maxWidth: 160 },

  errorBox: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: space.md, padding: space.md, borderRadius: radius.md, backgroundColor: 'rgba(21,17,58,0.92)', borderWidth: 1, borderColor: colors.line },
  errorText: { fontFamily: fonts.body, fontSize: 14, color: colors.text, flexShrink: 1 },
  retry: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: colors.cyan, paddingHorizontal: space.md, height: 34, borderRadius: radius.pill },
  retryText: { fontFamily: fonts.bold, fontSize: 13, color: colors.night },

  bottom: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: space.lg, gap: space.md, alignItems: 'center' },
  // Ondas alinhadas ao conteúdo interno do card e apoiadas na borda dele.
  vizWrap: { width: '100%', maxWidth: 960, paddingHorizontal: space.lg + space.xs, marginBottom: -space.md },
  panel: {
    width: '100%', maxWidth: 960, gap: space.lg,
    padding: space.lg + 2, borderRadius: 22,
    backgroundColor: 'rgba(15,12,44,0.82)', borderWidth: 1, borderColor: colors.line,
    shadowColor: '#000', shadowOpacity: 0.55, shadowRadius: 32, shadowOffset: { width: 0, height: 18 }, elevation: 14,
    // Desfoque funcional: mantém o texto legível sobre cenas muito claras.
    ...(Platform.OS === 'web' ? ({ backdropFilter: 'blur(18px) saturate(140%)' } as object) : null),
  },
  panelEdge: { position: 'absolute', top: -1, left: 28, right: 28, height: 1, opacity: 0.9 },
  scanlines: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    ...({ backgroundImage: 'repeating-linear-gradient(to bottom, rgba(10,8,32,0) 0px, rgba(10,8,32,0) 2px, rgba(10,8,32,0.16) 3px)', mixBlendMode: 'multiply' } as object),
  },
  panelWide: { flexDirection: 'row', alignItems: 'center', gap: space.xxl },
  nowPlaying: { flexDirection: 'row', alignItems: 'center', gap: space.md, minWidth: 0 },
  cover: {
    width: 64, height: 64, borderRadius: radius.md, borderWidth: 1,
    shadowOpacity: 0.45, shadowRadius: 14, shadowOffset: { width: 0, height: 6 }, backgroundColor: colors.surfaceRaised, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: 4 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 7, height: 20, borderRadius: radius.sm },
  liveBadgeText: { fontFamily: fonts.pixel, fontSize: 16, lineHeight: 18, letterSpacing: 1.5 },
  liveDot: { width: 6, height: 6, borderRadius: 1 },
  liveText: { fontFamily: fonts.medium, fontSize: 12, color: colors.textMuted, flexShrink: 1 },
  trackTitle: { fontFamily: fonts.bold, fontSize: 18, letterSpacing: -0.2, color: colors.text },
  trackArtist: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted, marginTop: 1 },

  // Três colunas iguais: o play fica no centro exato, seja qual for a largura do volume.
  controls: { flexDirection: 'row', alignItems: 'center' },
  controlsStacked: { paddingTop: space.md, borderTopWidth: 1, borderTopColor: colors.line },
  // No desktop os controles entram direto na linha do card: [faixa | play | volume].
  controlsWide: { display: 'contents' },
  slotStart: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' },
  slotEnd: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
  play: {
    width: 68, height: 68, borderRadius: 34, alignItems: 'center', justifyContent: 'center',
    borderWidth: 4, overflow: 'visible',
    shadowOpacity: 0.55, shadowRadius: 18, shadowOffset: { width: 0, height: 8 }, elevation: 10,
  },
  playFill: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 30 },
  playIcon: { zIndex: 1, alignItems: 'center', justifyContent: 'center' },
  volume: { flexDirection: 'row', alignItems: 'center', gap: space.xs, minWidth: 0 },
  iconBtn: { width: 44, height: 44, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },

  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.night, alignItems: 'center', justifyContent: 'center', gap: space.xl },
  overlayGif: { width: 240, height: 240, borderRadius: radius.lg },
  overlayText: { fontFamily: fonts.pixel, fontSize: 26, color: colors.pink, letterSpacing: 1 },
});
