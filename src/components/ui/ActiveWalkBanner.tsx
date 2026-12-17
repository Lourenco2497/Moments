import { useRouter } from 'expo-router';
import { Navigation } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

export function ActiveWalkBanner() {
  const router = useRouter();
  const activeWalk = useAppStore((s) => s.activeWalk);
  const togglePauseWalk = useAppStore((s) => s.togglePauseWalk);

  if (!activeWalk) return null;

  const handleResume = () => {
    if (activeWalk.status === 'paused') {
      togglePauseWalk();
    }
    router.push('/walk/active');
  };

  return (
    <View style={styles.outer}>
      <Pressable onPress={() => router.push('/walk/active')} style={styles.banner}>
        <View style={styles.info}>
          <View style={styles.iconCircle}>
            <Navigation size={15} color={COLORS.primary} />
          </View>
          <View style={styles.texts}>
            <Text style={styles.statusLabel}>
              {activeWalk.status === 'paused' ? 'Passeio em pausa' : 'Percurso em curso'} ·{' '}
              {activeWalk.distanceDoneKm.toFixed(1).replace('.', ',')} km
            </Text>
            <Text style={styles.routeLabel} numberOfLines={1}>
              {activeWalk.routeTitle}
            </Text>
          </View>
        </View>

        <Pressable onPress={handleResume} style={styles.resumeBtn}>
          <Text style={styles.resumeText}>Retomar</Text>
        </Pressable>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
  },
  banner: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  info: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconCircle: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.tintGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
  },
  statusLabel: {
    fontFamily: FONTS.heading,
    fontSize: 12,
    color: COLORS.primary,
  },
  routeLabel: {
    fontFamily: FONTS.body,
    fontSize: 11,
    color: COLORS.textMuted,
  },
  resumeBtn: {
    backgroundColor: COLORS.tintGreen,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.sm,
  },
  resumeText: {
    fontFamily: FONTS.heading,
    fontSize: 12,
    color: COLORS.primary,
  },
});
