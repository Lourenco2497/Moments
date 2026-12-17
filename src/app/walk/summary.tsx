import { useLocalSearchParams, useRouter } from 'expo-router';
import { CheckCircle2 } from 'lucide-react-native';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/ui/Button';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

export default function WalkSummaryScreen() {
  const { walkId } = useLocalSearchParams<{ walkId?: string }>();
  const router = useRouter();
  const completedWalks = useAppStore((s) => s.completedWalks);

  const walk = useMemo(() => {
    if (walkId) {
      const found = completedWalks.find((w) => w.id === walkId);
      if (found) return found;
    }
    return completedWalks[0] ?? null;
  }, [completedWalks, walkId]);

  const durationMinutes = walk ? Math.max(1, Math.round(walk.durationSeconds / 60)) : 1;

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <View style={styles.top}>
          <View style={styles.statusPill}>
            <CheckCircle2 size={16} color={COLORS.primary} />
            <Text style={styles.statusText}>Passeio guardado</Text>
          </View>

          <Text style={styles.title}>Resumo do passeio</Text>
          <Text style={styles.subtitle}>
            {walk?.routeTitle ?? 'Passadiços da Ria de Aveiro'}
          </Text>

          <View style={styles.statsCard}>
            <Text style={styles.cardHeading}>O teu passeio</Text>
            <View style={styles.metricsRow}>
              <View style={styles.metric}>
                <Text style={styles.metricValue}>
                  {(walk?.distanceKm ?? 0.4).toFixed(1).replace('.', ',')} km
                </Text>
                <Text style={styles.metricLabel}>Distância</Text>
              </View>
              <View style={styles.metric}>
                <Text style={styles.metricValue}>{durationMinutes} min</Text>
                <Text style={styles.metricLabel}>Duração</Text>
              </View>
              <View style={styles.metric}>
                <Text style={styles.metricValue}>{walk?.momentsCapturedCount ?? 0}</Text>
                <Text style={styles.metricLabel}>Momentos</Text>
              </View>
            </View>
            <Text style={styles.helper}>
              Podes voltar a este resumo em Perfil, nos teus passeios.
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            label="Ir para o perfil"
            size="lg"
            onPress={() => router.replace('/(tabs)/perfil')}
          />
          <Button
            label="Explorar mapa"
            variant="outline"
            size="lg"
            onPress={() => router.replace('/(tabs)/explorar')}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  container: {
    flex: 1,
    padding: SPACING.lg,
    justifyContent: 'space-between',
  },
  top: {
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  statusPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.tintGreen,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.md,
  },
  statusText: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.primary },
  title: { fontFamily: FONTS.heading, fontSize: 28, color: COLORS.primary, marginTop: 4 },
  subtitle: { fontFamily: FONTS.subheading, fontSize: 16, color: COLORS.textMuted },
  statsCard: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: SPACING.md,
  },
  cardHeading: { fontFamily: FONTS.heading, fontSize: 16, color: COLORS.primary },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: SPACING.sm,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  metric: { flex: 1, alignItems: 'center', gap: 2 },
  metricValue: { fontFamily: FONTS.heading, fontSize: 20, color: COLORS.primary },
  metricLabel: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.textMuted },
  helper: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted, lineHeight: 18 },
  actions: { gap: 10 },
});
