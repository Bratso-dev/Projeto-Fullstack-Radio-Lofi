import { Image } from 'expo-image';
import { Heart, Music2 } from 'lucide-react-native';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radius, space, withAlpha } from '../theme/tokens';
import { mediaUrl } from '../services/api';
import type { Track } from '../types/radio';
import { Tap } from './Pressable';

const formatDuration = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

interface Props {
  track: Track;
  accent: string;
  isCurrent: boolean;
  isFavorite: boolean;
  onPlay: () => void;
  onToggleFavorite: () => void;
  meta?: string;
}

export const TrackRow: React.FC<Props> = ({ track, accent, isCurrent, isFavorite, onPlay, onToggleFavorite, meta }) => (
  <View style={[styles.row, isCurrent && { backgroundColor: withAlpha(accent, 0.12) }]}>
    <Tap
      onPress={onPlay}
      accessibilityLabel={`Tocar ${track.title}`}
      style={({ hovered }) => [styles.main, hovered && { opacity: 0.85 }]}
    >
      <View style={styles.cover}>
        {track.artist?.avatar_url
          ? <Image source={mediaUrl(track.artist.avatar_url)} style={StyleSheet.absoluteFill} contentFit="cover" />
          : <Music2 size={18} color={colors.textFaint} />}
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.title, isCurrent && { color: accent }]} numberOfLines={1}>{track.title}</Text>
        <Text style={styles.meta} numberOfLines={1}>
          {track.artist?.name ?? 'Artista desconhecido'}
          {meta ? ` · ${meta}` : track.duration_seconds ? ` · ${formatDuration(track.duration_seconds)}` : ''}
        </Text>
      </View>
    </Tap>
    <Tap
      onPress={onToggleFavorite}
      hitSlop={6}
      accessibilityLabel={isFavorite ? `Remover ${track.title} dos favoritos` : `Favoritar ${track.title}`}
      accessibilityState={{ selected: isFavorite }}
      style={({ hovered }) => [styles.fav, hovered && { backgroundColor: colors.surfaceRaised }]}
    >
      <Heart size={18} color={isFavorite ? colors.pink : colors.textFaint} fill={isFavorite ? colors.pink : 'transparent'} />
    </Tap>
  </View>
);

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', borderRadius: radius.md, paddingRight: space.xs },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: space.md, padding: space.sm, minWidth: 0 },
  cover: { width: 44, height: 44, borderRadius: radius.sm, backgroundColor: colors.surfaceRaised, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  title: { fontFamily: fonts.medium, fontSize: 15, color: colors.text },
  meta: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted, marginTop: 2, fontVariant: ['tabular-nums'] },
  fav: { width: 40, height: 40, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
