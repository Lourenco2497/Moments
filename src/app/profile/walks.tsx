import { useRouter } from 'expo-router';
import { ChevronRight, Footprints } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

export default function ProfileWalksScreen() {
  const router = useRouter();
  const completedWalks = useAppStore((s) => s.completedWalks);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Os teus passeios" hideProfile />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {completedWalks.length === 0 ? (
          <View style={styles.emptyWrap}>
            <EmptyState
              icon={<Footprints size={28} color={COLORS.primary} />}
              title="Ainda não tens passeios guardados"
              subtitle="Inicia um percurso no mapa e termina-o para guardar o teu histórico aqui."
            />
            <Button
              label="Explorar percursos"
              onPress={() => router.replace('/(tabs)/explorar')}
            />
          </View>
        ) : (
          completedWalks.map((walk) => {
            const mins = Math.max(1, Math.round(walk.durationSeconds / 60));
            const dateLabel = new Date(walk.completedAt).toLocaleDateString('pt-PT', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            });
            return (
              <Pressable
                key={walk.id}
                onPress={() =>
                  router.push({ pathname: '/walk/summary', params: { walkId: walk.id } })
                }
                style={styles.card}>
                <View style={styles.iconBox}>
                  <Footprints size={20} color={COLORS.primary} />
                </View>
                <View style={styles.texts}>
                  <Text style={styles.title} numberOfLines={1}>
                    {walk.routeTitle}
                  </Text>
                  <Text style={styles.date}>{dateLabel}</Text>
                  <Text style={styles.metrics}>
                    {walk.distanceKm.toFixed(1).replace('.', ',')} km · {mins} min ·{' '}
                    {walk.momentsCapturedCount}{' '}
                    {walk.momentsCapturedCount === 1 ? 'momento' : 'momentos'}
                  </Text>
                </View>
                <ChevronRight size={18} color={COLORS.textMuted} />
              </Pressable>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.sm, flexGrow: 1 },
  emptyWrap: { flex: 1, justifyContent: 'center', gap: SPACING.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: 2 },
  title: { fontFamily: FONTS.heading, fontSize: 15, color: COLORS.primary },
  date: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
  metrics: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.text, marginTop: 2 },
});
