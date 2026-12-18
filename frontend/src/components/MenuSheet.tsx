import { ChevronLeft, ChevronRight, Heart, History, LogIn, LogOut } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { useAuth } from '../context/AuthContext';
import { useFavorites } from '../context/FavoritesContext';
import { usePlayer } from '../context/PlayerContext';
import { HistoryEntry, historyService } from '../services/api';
import { colors, fonts, radius, space } from '../theme/tokens';
import { Tap } from './Pressable';
import { Sheet } from './Sheet';
import { TrackRow } from './TrackRow';

interface Props {
  visible: boolean;
  onClose: () => void;
  onOpenFavorites: () => void;
}

const timeAgo = (iso: string) => {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return 'agora';
  if (mins < 60) return `há ${mins} min`;
  const h = Math.round(mins / 60);
  return h < 24 ? `há ${h} h` : `há ${Math.round(h / 24)} d`;
};

export const MenuSheet: React.FC<Props> = ({ visible, onClose, onOpenFavorites }) => {
  const { isAuthenticated, user, signInWithGoogle, signOut } = useAuth();
  const { favoriteTracks, isFavorite, toggleFavorite } = useFavorites();
  const { currentStation, currentTrack, playTrack } = usePlayer();
  const [panel, setPanel] = useState<'menu' | 'history'>('menu');
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyState, setHistoryState] = useState<'loading' | 'idle' | 'error'>('idle');

  useEffect(() => { if (!visible) setPanel('menu'); }, [visible]);

  useEffect(() => {
    if (panel !== 'history' || !isAuthenticated) return;
    setHistoryState('loading');
    historyService.getHistory()
      .then((h) => { setHistory(h); setHistoryState('idle'); })
      .catch(() => setHistoryState('error'));
  }, [panel, isAuthenticated]);

  const accent = currentStation?.theme_color ?? colors.cyan;

  if (panel === 'history') {
    return (
      <Sheet visible={visible} onClose={onClose} title="Histórico" subtitle="O que tocou para você" side="right">
        <Tap onPress={() => setPanel('menu')} style={styles.back} accessibilityLabel="Voltar ao menu">
          <ChevronLeft size={18} color={colors.textMuted} />
          <Text style={styles.backText}>Menu</Text>
        </Tap>
        {historyState === 'loading' ? (
          <ActivityIndicator color={accent} style={{ marginVertical: space.xxl }} />
        ) : (
          <FlatList
            data={history}
            keyExtractor={(e) => String(e.id)}
            contentContainerStyle={{ gap: 2, paddingBottom: space.lg }}
            ListEmptyComponent={
              <Text style={styles.empty}>
                {historyState === 'error' ? 'Não deu para carregar o histórico. Tente de novo em instantes.' : 'Nada por aqui ainda. Dê play e suas faixas aparecem nesta lista.'}
              </Text>
            }
            renderItem={({ item }) => (
              <TrackRow
                track={item.track}
                accent={accent}
                meta={timeAgo(item.played_at)}
                isCurrent={currentTrack?.id === item.track.id}
                isFavorite={isFavorite(item.track.id)}
                onPlay={() => { playTrack(item.track); onClose(); }}
                onToggleFavorite={() => toggleFavorite(item.track)}
              />
            )}
          />
        )}
      </Sheet>
    );
  }

  return (
    <Sheet visible={visible} onClose={onClose} title="Lo-Fi Radio" side="right">
      {isAuthenticated && user ? (
        <View style={styles.profile}>
          {user.avatar ? <Image source={user.avatar} style={styles.avatar} /> : <View style={styles.avatar} />}
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.name} numberOfLines={1}>{user.name}</Text>
            <Text style={styles.email} numberOfLines={1}>{user.email}</Text>
          </View>
        </View>
      ) : null}

      <View style={styles.items}>
        <MenuItem icon={<Heart size={20} color={colors.pink} />} label="Favoritas" detail={String(favoriteTracks.length)} onPress={() => { onClose(); onOpenFavorites(); }} />
        {isAuthenticated && (
          <MenuItem icon={<History size={20} color={colors.cyan} />} label="Histórico" onPress={() => setPanel('history')} />
        )}
      </View>

      <View style={styles.divider} />

      {isAuthenticated ? (
        <MenuItem icon={<LogOut size={20} color={colors.textMuted} />} label="Sair da conta" onPress={async () => { await signOut(); onClose(); }} />
      ) : (
        <>
          <Text style={styles.hint}>Entre para guardar favoritas e histórico em qualquer aparelho.</Text>
          <MenuItem icon={<LogIn size={20} color={colors.text} />} label="Entrar com Google" onPress={signInWithGoogle} />
        </>
      )}
    </Sheet>
  );
};

const MenuItem: React.FC<{ icon: React.ReactNode; label: string; detail?: string; onPress: () => void }> = ({ icon, label, detail, onPress }) => (
  <Tap onPress={onPress} style={({ hovered }) => [styles.item, hovered && { backgroundColor: colors.surfaceRaised }]}>
    {icon}
    <Text style={styles.itemLabel}>{label}</Text>
    {detail ? <Text style={styles.itemDetail}>{detail}</Text> : null}
    <ChevronRight size={18} color={colors.textFaint} />
  </Tap>
);

const styles = StyleSheet.create({
  profile: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.lg },
  avatar: { width: 44, height: 44, borderRadius: radius.pill, backgroundColor: colors.surfaceRaised },
  name: { fontFamily: fonts.medium, fontSize: 15, color: colors.text },
  email: { fontFamily: fonts.body, fontSize: 13, color: colors.textMuted },
  items: { gap: 2 },
  item: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md + 2, paddingHorizontal: space.sm, borderRadius: radius.md },
  itemLabel: { flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.text },
  itemDetail: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted, fontVariant: ['tabular-nums'] },
  divider: { height: 1, backgroundColor: colors.line, marginVertical: space.md },
  hint: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.textMuted, marginBottom: space.xs, paddingHorizontal: space.sm },
  back: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: space.md, alignSelf: 'flex-start', paddingVertical: space.xs },
  backText: { fontFamily: fonts.medium, fontSize: 14, color: colors.textMuted },
  empty: { fontFamily: fonts.body, fontSize: 14, color: colors.textMuted, textAlign: 'center', paddingVertical: space.xxl, paddingHorizontal: space.lg },
});
