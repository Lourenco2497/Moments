import { useRouter } from 'expo-router';
import { Navigation } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

export function ActiveWalkBanner() {
  const router = useRouter();
  const activeWalk = useAppStore((s) => s.activeWalk);
  const togglePauseWalk = useAppStore((s) => s.togglePauseWalk);
  const finishWalk = useAppStore((s) => s.finishWalk);

  if (!activeWalk) return null;

  return (
    <View style={styles.outer}>
      <Pressable
        onPress={() =>
          router.push({ pathname: '/route/[id]', params: { id: activeWalk.routeId } })
        }
        style={styles.banner}>
        <View style={styles.info}>
          <View style={styles.iconCircle}>
            <Navigation size={15} color={COLORS.primary} />
          </View>
          <View style={styles.texts}>
            <Text style={styles.statusLabel}>
              {activeWalk.status === 'paused' ? 'Passeio em pausa' : 'Percurso em curso'} ·{' '}
              {activeWalk.distanceDoneKm.toFixed(1)} km
            </Text>
            <Text style={styles.routeLabel} numberOfLines={1}>
              {activeWalk.routeTitle}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Pressable onPress={togglePauseWalk} style={styles.resumeBtn}>
            <Text style={styles.resumeText}>
              {activeWalk.status === 'paused' ? 'Retomar' : 'Pausar'}
            </Text>
          </Pressable>
          <Pressable onPress={() => finishWalk()} style={styles.finishBtn}>
            <Text style={styles.finishText}>Terminar</Text>
          </Pressable>
        </View>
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
    paddingHorizontal: 12,
    paddingVertical: 8,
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
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  resumeBtn: {
    backgroundColor: COLORS.tintGreen,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  resumeText: {
    fontFamily: FONTS.heading,
    fontSize: 12,
    color: COLORS.primary,
  },
  finishBtn: {
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  finishText: {
    fontFamily: FONTS.heading,
    fontSize: 12,
    color: COLORS.danger,
  },
});
