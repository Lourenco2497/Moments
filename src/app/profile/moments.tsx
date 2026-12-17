import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { Camera, EyeOff } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { MomentCard } from '@/components/ui/MomentCard';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { Moment } from '@/types/models';

export default function ProfileMomentsScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<'all' | 'public' | 'private'>('all');

  const currentUser = useAppStore((s) => s.currentUser);
  const moments = useAppStore((s) => s.moments);
  const toggleLikeMoment = useAppStore((s) => s.toggleLikeMoment);
  const showToast = useAppStore((s) => s.showToast);

  const myMoments = useMemo(() => {
    if (!currentUser) return [];
    return moments.filter((m) => m.authorId === currentUser.id);
  }, [moments, currentUser]);

  const filtered = useMemo(() => {
    if (filter === 'all') return myMoments;
    return myMoments.filter((m) => m.visibility === filter);
  }, [myMoments, filter]);

  const handleShare = async (m: Moment) => {
    const msg = `${m.title} (${m.locationName}) — Moments Aveiro`;
    try {
      await Share.share({ message: msg });
    } catch {
      await Clipboard.setStringAsync(msg);
      showToast('Ligação do momento copiada');
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Os teus momentos" hideProfile />

      <View style={styles.filterBar}>
        <Chip label="Todos" active={filter === 'all'} onPress={() => setFilter('all')} />
        <Chip label="Públicos" active={filter === 'public'} onPress={() => setFilter('public')} />
        <Chip
          label="Só para mim"
          active={filter === 'private'}
          onPress={() => setFilter('private')}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <View style={styles.emptyWrap}>
            <EmptyState
              icon={<Camera size={28} color={COLORS.primary} />}
              title="Sem momentos nesta vista"
              subtitle="Inicia um percurso no mapa e captura momentos ao longo do teu caminho."
            />
            <Button
              label="Explorar percursos"
              onPress={() => router.replace('/(tabs)/explorar')}
            />
          </View>
        ) : (
          filtered.map((m) => (
            <View key={m.id} style={styles.itemWrap}>
              {m.visibility === 'private' ? (
                <View style={styles.privateBadge}>
                  <EyeOff size={13} color={COLORS.neutral} />
                  <Text style={styles.privateText}>Só para mim · Visível apenas no teu perfil</Text>
                </View>
              ) : null}
              <MomentCard
                moment={m}
                onPressCard={() => router.push({ pathname: '/moment/[id]', params: { id: m.id } })}
                onToggleLike={() => toggleLikeMoment(m.id)}
                onPressComments={() =>
                  router.push({ pathname: '/moment/[id]', params: { id: m.id } })
                }
                onPressShare={() => handleShare(m)}
              />
            </View>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  filterBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  content: { padding: SPACING.md, gap: SPACING.md, flexGrow: 1 },
  emptyWrap: { flex: 1, justifyContent: 'center', gap: SPACING.md },
  itemWrap: { gap: 6 },
  privateBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF5E0',
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  privateText: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.neutral },
});
