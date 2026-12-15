import { Navigation } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

export function ActiveWalkBanner() {
  const activeWalk = useAppStore((s) => s.activeWalk);
  const togglePauseWalk = useAppStore((s) => s.togglePauseWalk);
  const finishWalk = useAppStore((s) => s.finishWalk);

  if (!activeWalk) return null;

  return (
    <View style={styles.banner}>
      <View style={styles.info}>
        <Navigation size={16} color={COLORS.surface} />
        <View style={styles.texts}>
          <Text style={styles.label} numberOfLines={1}>
            {activeWalk.status === 'paused' ? 'Passeio em pausa' : 'Percurso em curso'} · {activeWalk.routeTitle}
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <Pressable onPress={togglePauseWalk} style={styles.secondaryBtn}>
          <Text style={styles.secondaryBtnText}>
            {activeWalk.status === 'paused' ? 'Retomar' : 'Pausar'}
          </Text>
        </Pressable>
        <Pressable onPress={finishWalk} style={styles.finishBtn}>
          <Text style={styles.finishBtnText}>Terminar</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  info: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  texts: {
    flex: 1,
  },
  label: {
    fontFamily: FONTS.subheading,
    fontSize: 13,
    color: COLORS.surface,
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  secondaryBtn: {
    backgroundColor: COLORS.secondary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  secondaryBtnText: {
    fontFamily: FONTS.subheading,
    fontSize: 12,
    color: COLORS.primary,
  },
  finishBtn: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  finishBtnText: {
    fontFamily: FONTS.subheading,
    fontSize: 12,
    color: COLORS.text,
  },
});
