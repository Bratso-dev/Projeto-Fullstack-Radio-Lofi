import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useFavorites } from '../context/FavoritesContext';
import { usePlayer } from '../context/PlayerContext';
import { radioService } from '../services/api';
import { colors, fonts, radius, space } from '../theme/tokens';
import type { Track } from '../types/radio';
import { Tap } from './Pressable';
import { Sheet } from './Sheet';
import { TrackRow } from './TrackRow';

export type TrackTab = 'station' | 'favorites';

interface Props {
  visible: boolean;
  initialTab: TrackTab;
  onClose: () => void;
}

export const TrackSheet: React.FC<Props> = ({ visible, initialTab, onClose }) => {
  const { currentStation, currentTrack, playTrack } = usePlayer();
  const { favoriteTracks, isFavorite, toggleFavorite } = useFavorites();
  const [tab, setTab] = useState<TrackTab>(initialTab);
  const [stationTracks, setStationTracks] = useState<Track[]>([]);
  const [state, setState] = useState<'idle' | 'loading' | 'error'>('idle');

  useEffect(() => { if (visible) setTab(initialTab); }, [visible, initialTab]);

  useEffect(() => {
    if (!visible || !currentStation) return;
    let alive = true;
    setState('loading');
    radioService.getTracks(currentStation.id)
      .then((tracks) => { if (alive) { setStationTracks(tracks); setState('idle'); } })
      .catch(() => alive && setState('error'));
    return () => { alive = false; };
  }, [visible, currentStation?.id]);

  const accent = currentStation?.theme_color ?? colors.cyan;
  const list = tab === 'station' ? stationTracks : favoriteTracks;

  const empty = tab === 'favorites'
    ? { title: 'Nenhuma favorita ainda', body: 'Toque no coração enquanto escuta para guardar uma faixa aqui.' }
    : state === 'error'
      ? { title: 'Não deu para carregar as faixas', body: 'Confira sua conexão e abra a lista de novo.' }
      : { title: 'Estação sem faixas', body: 'Essa estação ainda não tem músicas cadastradas.' };

  return (
    <Sheet
      visible={visible}
      onClose={onClose}
      title={tab === 'station' ? currentStation?.name ?? 'Faixas' : 'Favoritas'}
      subtitle={`${list.length} ${list.length === 1 ? 'faixa' : 'faixas'}`}
    >
      <View style={styles.tabs} accessibilityRole="tablist">
        {(['station', 'favorites'] as const).map((t) => {
          const active = tab === t;
          return (
            <Tap
              key={t}
              onPress={() => setTab(t)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[styles.tab, active && { backgroundColor: colors.surfaceRaised, borderColor: colors.lineStrong }]}
            >
              <Text style={[styles.tabText, active && { color: colors.text }]}>{t === 'station' ? 'Nesta estação' : 'Favoritas'}</Text>
            </Tap>
          );
        })}
      </View>

      {tab === 'station' && state === 'loading' ? (
        <ActivityIndicator color={accent} style={{ marginVertical: space.xxl }} />
      ) : (
        <FlatList
          data={list}
          keyExtractor={(t) => String(t.id)}
          contentContainerStyle={{ paddingBottom: space.lg, gap: 2 }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.emptyTitle}>{empty.title}</Text>
              <Text style={styles.emptyBody}>{empty.body}</Text>
            </View>
          }
          renderItem={({ item }) => (
            <TrackRow
              track={item}
              accent={accent}
              isCurrent={currentTrack?.id === item.id}
              isFavorite={isFavorite(item.id)}
              onPlay={() => playTrack(item)}
              onToggleFavorite={() => toggleFavorite(item)}
            />
          )}
        />
      )}
    </Sheet>
  );
};

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: space.sm, marginBottom: space.md },
  tab: { flex: 1, paddingVertical: space.sm + 2, alignItems: 'center', borderRadius: radius.md, borderWidth: 1, borderColor: 'transparent' },
  tabText: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted },
  empty: { paddingVertical: space.xxl, alignItems: 'center', gap: space.xs },
  emptyTitle: { fontFamily: fonts.medium, fontSize: 15, color: colors.text },
  emptyBody: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted, textAlign: 'center', maxWidth: 280 },
});
