import { Award, CheckCircle2, Lock } from 'lucide-react-native';
import { useMemo } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { computeAchievements } from '@/utils/achievements';

export default function ProfileAchievementsScreen() {
  const user = useAppStore((s) => s.currentUser);
  const moments = useAppStore((s) => s.moments);
  const savedRouteIds = useAppStore((s) => s.savedRouteIds);
  const joinedGroupIds = useAppStore((s) => s.joinedGroupIds);
  const joinedChallengeIds = useAppStore((s) => s.joinedChallengeIds);
  const completedWalks = useAppStore((s) => s.completedWalks);

  const achievements = useMemo(() => {
    const userMomentsCount = user
      ? moments.filter((m) => m.authorId === user.id).length
      : 0;
    return computeAchievements({
      routesCompleted: user?.stats.routesCompleted ?? 0,
      userMomentsCount,
      savedRoutesCount: savedRouteIds.length,
      joinedGroupsCount: joinedGroupIds.length,
      joinedChallengesCount: joinedChallengeIds.length,
      sessionWalksCount: completedWalks.length,
    });
  }, [
    user,
    moments,
    savedRouteIds.length,
    joinedGroupIds.length,
    joinedChallengeIds.length,
    completedWalks.length,
  ]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const pct = Math.round((unlockedCount / achievements.length) * 100);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="As tuas conquistas" hideProfile />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <Award size={22} color={COLORS.accent} />
            <Text style={styles.summaryTitle}>
              {unlockedCount} de {achievements.length} conquistas desbloqueadas
            </Text>
          </View>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.max(6, pct)}%` }]} />
          </View>
          <Text style={styles.summarySub}>
            Continua a explorar os percursos de Aveiro e a partilhar momentos.
          </Text>
        </View>

        {achievements.map((item) => (
          <View
            key={item.id}
            style={[styles.card, item.unlocked ? styles.cardUnlocked : styles.cardLocked]}>
            <View
              style={[
                styles.badgeIcon,
                item.unlocked ? styles.badgeUnlocked : styles.badgeLocked,
              ]}>
              {item.unlocked ? (
                <CheckCircle2 size={20} color={COLORS.primary} />
              ) : (
                <Lock size={18} color={COLORS.textMuted} />
              )}
            </View>
            <View style={styles.texts}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.desc}>{item.description}</Text>
              <Text
                style={[
                  styles.progress,
                  item.unlocked ? styles.progressUnlocked : styles.progressLocked,
                ]}>
                {item.unlocked ? `Desbloqueada · ${item.progressLabel}` : item.progressLabel}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.sm, paddingBottom: SPACING.xl },
  summaryCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 8,
    marginBottom: SPACING.xs,
  },
  summaryTop: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  summaryTitle: { fontFamily: FONTS.heading, fontSize: 16, color: COLORS.surface, flex: 1 },
  track: {
    height: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: COLORS.lightGreen },
  summarySub: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.tintGreen },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    padding: SPACING.md,
  },
  cardUnlocked: {
    backgroundColor: COLORS.surface,
    borderColor: COLORS.border,
  },
  cardLocked: {
    backgroundColor: COLORS.tintSoft,
    borderColor: COLORS.borderSubtle,
  },
  badgeIcon: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeUnlocked: { backgroundColor: COLORS.tintGreen },
  badgeLocked: { backgroundColor: COLORS.surface },
  texts: { flex: 1, gap: 2 },
  title: { fontFamily: FONTS.heading, fontSize: 15, color: COLORS.text },
  desc: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted, lineHeight: 17 },
  progress: { fontFamily: FONTS.subheading, fontSize: 12, marginTop: 2 },
  progressUnlocked: { color: COLORS.primary },
  progressLocked: { color: COLORS.textMuted },
});
