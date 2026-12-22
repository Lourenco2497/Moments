import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  Award,
  Bookmark,
  Camera,
  ChevronRight,
  Footprints,
  Settings,
  Trophy,
  UserCheck,
} from 'lucide-react-native';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { MOCK_CHALLENGES } from '@/mocks/data';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { computeAchievements } from '@/utils/achievements';

function formatPtNumber(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

export default function PerfilScreen() {
  const router = useRouter();
  const user = useAppStore((s) => s.currentUser);
  const moments = useAppStore((s) => s.moments);
  const savedRouteIds = useAppStore((s) => s.savedRouteIds);
  const savedPlaceIds = useAppStore((s) => s.savedPlaceIds);
  const completedWalks = useAppStore((s) => s.completedWalks);
  const joinedGroupIds = useAppStore((s) => s.joinedGroupIds);
  const joinedChallengeIds = useAppStore((s) => s.joinedChallengeIds);

  const myMomentsCount = useMemo(
    () => (user ? moments.filter((m) => m.authorId === user.id).length : 0),
    [moments, user]
  );

  const unlockedCount = useMemo(() => {
    if (!user) return 0;
    return computeAchievements({
      routesCompleted: user.stats.routesCompleted,
      userMomentsCount: myMomentsCount,
      savedRoutesCount: savedRouteIds.length,
      joinedGroupsCount: joinedGroupIds.length,
      joinedChallengesCount: joinedChallengeIds.length,
      sessionWalksCount: completedWalks.length,
    }).filter((a) => a.unlocked).length;
  }, [
    user,
    myMomentsCount,
    savedRouteIds.length,
    joinedGroupIds.length,
    joinedChallengeIds.length,
    completedWalks.length,
  ]);

  const joinedChallenges = useMemo(() => {
    const active = MOCK_CHALLENGES.filter((c) => joinedChallengeIds.includes(c.id));
    return active.sort((a, b) =>
      a.id === 'challenge-nov' ? -1 : b.id === 'challenge-nov' ? 1 : 0
    );
  }, [joinedChallengeIds]);

  if (!user) {
    return (
      <View style={styles.screen}>
        <AppHeader variant="brand" title="Perfil" hideProfile />
        <View style={styles.signedOutWrap}>
          <EmptyState
            icon={<UserCheck size={28} color={COLORS.primary} />}
            title="Sessão terminada"
            subtitle="Inicia sessão ou cria uma conta para aceder ao teu perfil, passeios e momentos."
          />
          <Button
            label="Iniciar sessão ou criar conta"
            size="lg"
            onPress={() => router.replace('/(auth)/welcome')}
          />
        </View>
      </View>
    );
  }

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const savedTotal = savedRouteIds.length + savedPlaceIds.length;
  const avatarSource = user.avatarUri
    ? typeof user.avatarUri === 'number'
      ? user.avatarUri
      : { uri: user.avatarUri }
    : null;

  const menuItems = [
    {
      title: 'Os teus passeios',
      subtitle:
        completedWalks.length > 0
          ? `${completedWalks.length} ${completedWalks.length === 1 ? 'passeio guardado' : 'passeios guardados'} nesta sessão`
          : 'Consulta os resumos dos teus passeios',
      icon: <Footprints size={19} color={COLORS.primary} />,
      onPress: () => router.push('/profile/walks'),
    },
    {
      title: 'Favoritos',
      subtitle: `${savedRouteIds.length} percursos · ${savedPlaceIds.length} locais`,
      icon: <Bookmark size={19} color={COLORS.primary} />,
      onPress: () => router.push('/profile/saved'),
    },
    {
      title: 'Os teus momentos',
      subtitle: `${myMomentsCount} ${myMomentsCount === 1 ? 'momento publicado' : 'momentos publicados'} (inclui privados)`,
      icon: <Camera size={19} color={COLORS.primary} />,
      onPress: () => router.push('/profile/moments'),
    },
    {
      title: 'As tuas conquistas',
      subtitle: `${unlockedCount}/6 conquistas desbloqueadas`,
      icon: <Award size={19} color={COLORS.primary} />,
      onPress: () => router.push('/profile/achievements'),
    },
    {
      title: 'Definições e demonstração',
      subtitle: 'Notificações, flags QA e conta',
      icon: <Settings size={19} color={COLORS.primary} />,
      onPress: () => router.push('/settings'),
    },
  ];

  return (
    <View style={styles.screen}>
      <AppHeader
        variant="brand"
        title="Perfil"
        hideProfile
        rightSlot={
          <Pressable
            onPress={() => router.push('/settings')}
            style={styles.gearBtn}
            accessibilityLabel="Definições">
            <Settings size={20} color={COLORS.primary} />
          </Pressable>
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.profileCard}>
          <View style={styles.heroTop}>
            <View style={styles.avatarCircle}>
              {avatarSource ? (
                <Image source={avatarSource} style={styles.avatarImage} contentFit="cover" />
              ) : (
                <Text style={styles.avatarText}>{initials || 'M'}</Text>
              )}
            </View>
            <View style={styles.identityCol}>
              <Text style={styles.name}>{user.name}</Text>
              <Text style={styles.handle}>
                {user.handle} · {user.location}
              </Text>
              <Text style={styles.memberSince}>Membro desde {user.memberSince}</Text>
            </View>
          </View>

          {user.bio ? <Text style={styles.bio}>{user.bio}</Text> : null}

          {user.interests.length > 0 ? (
            <View style={styles.interestsWrap}>
              {user.interests.map((tag) => (
                <View key={tag} style={styles.interestPill}>
                  <Text style={styles.interestText}>{tag}</Text>
                </View>
              ))}
            </View>
          ) : null}

          <Button
            label="Editar perfil"
            variant="outline"
            size="sm"
            onPress={() => router.push('/profile/edit')}
            style={styles.editBtn}
          />

          <View style={styles.statsRow}>
            <Pressable
              onPress={() => router.push('/profile/walks')}
              style={styles.statBox}
              accessibilityLabel="Ver os teus passeios">
              <Text style={styles.statValue}>{user.stats.routesCompleted}</Text>
              <Text style={styles.statLabel}>Percursos</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/profile/moments')}
              style={styles.statBox}
              accessibilityLabel="Ver os teus momentos">
              <Text style={styles.statValue}>{myMomentsCount}</Text>
              <Text style={styles.statLabel}>Momentos</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/profile/saved')}
              style={styles.statBox}
              accessibilityLabel="Ver favoritos">
              <Text style={styles.statValue}>{savedTotal}</Text>
              <Text style={styles.statLabel}>Guardados</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.challengeSection}>
          <Text style={styles.sectionHeading}>Desafio atual</Text>
          {joinedChallenges.length === 0 ? (
            <Pressable
              onPress={() => router.push('/(tabs)/comunidade')}
              style={styles.emptyChallengeCard}>
              <View style={styles.emptyChallengeIcon}>
                <Trophy size={18} color={COLORS.primary} />
              </View>
              <View style={styles.emptyChallengeTexts}>
                <Text style={styles.emptyChallengeTitle}>Ainda sem desafio ativo</Text>
                <Text style={styles.emptyChallengeSub}>
                  Explora a Comunidade para participar no desafio mensal de Aveiro.
                </Text>
              </View>
              <ChevronRight size={18} color={COLORS.textMuted} />
            </Pressable>
          ) : (
            joinedChallenges.map((ch) => {
              const pct = Math.min(100, Math.round((ch.progressKm / ch.goalKm) * 100));
              const isMonthly = ch.id === 'challenge-nov';
              return (
                <Pressable
                  key={ch.id}
                  onPress={() =>
                    router.push({
                      pathname: '/community/challenge/[id]',
                      params: { id: ch.id },
                    })
                  }
                  style={styles.challengeCard}>
                  <View style={styles.challengeTopRow}>
                    <View style={styles.challengeBadge}>
                      <Text style={styles.challengeBadgeText}>
                        {isMonthly ? 'DESAFIO DO MÊS' : 'DESAFIO ATIVO'}
                      </Text>
                    </View>
                    <Text style={styles.challengeDays}>Faltam {ch.daysLeft} dias</Text>
                  </View>
                  <Text style={styles.challengeTitle}>{ch.title}</Text>
                  <View style={styles.challengeProgressRow}>
                    <Text style={styles.challengeProgressText}>
                      {formatPtNumber(ch.progressKm)} de {formatPtNumber(ch.goalKm)} km
                    </Text>
                    <Text style={styles.challengePct}>{pct}%</Text>
                  </View>
                  <View style={styles.challengeTrack}>
                    <View style={[styles.challengeFill, { width: `${Math.max(4, pct)}%` }]} />
                  </View>
                </Pressable>
              );
            })
          )}
        </View>

        <View style={styles.menuCard}>
          {menuItems.map((item, idx) => (
            <Pressable
              key={item.title}
              onPress={item.onPress}
              style={[styles.menuRow, idx > 0 && styles.menuRowBorder]}>
              <View style={styles.menuIcon}>{item.icon}</View>
              <View style={styles.menuTexts}>
                <Text style={styles.menuTitle}>{item.title}</Text>
                <Text style={styles.menuSub} numberOfLines={1}>
                  {item.subtitle}
                </Text>
              </View>
              <ChevronRight size={18} color={COLORS.textMuted} />
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  signedOutWrap: {
    flex: 1,
    padding: SPACING.md,
    justifyContent: 'center',
    gap: SPACING.md,
  },
  gearBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: { padding: SPACING.md, paddingBottom: SPACING.xl, gap: SPACING.md },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: 12,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatarCircle: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: { width: '100%', height: '100%' },
  avatarText: { fontFamily: FONTS.heading, fontSize: 20, color: COLORS.surface },
  identityCol: { flex: 1, gap: 2 },
  name: { fontFamily: FONTS.heading, fontSize: 20, color: COLORS.primary },
  handle: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.textMuted },
  memberSince: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
  bio: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.text, lineHeight: 20 },
  interestsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  interestPill: {
    backgroundColor: COLORS.tintSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  interestText: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.primary },
  editBtn: { alignSelf: 'flex-start' },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  statBox: { alignItems: 'center', flex: 1, paddingVertical: 4 },
  statValue: { fontFamily: FONTS.heading, fontSize: 20, color: COLORS.primary },
  statLabel: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
  challengeSection: { gap: 8 },
  sectionHeading: { fontFamily: FONTS.heading, fontSize: 15, color: COLORS.primary },
  challengeCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    padding: 14,
    gap: 8,
  },
  challengeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  challengeBadge: {
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  challengeBadgeText: { fontFamily: FONTS.heading, fontSize: 10, color: COLORS.primary },
  challengeDays: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.surface },
  challengeTitle: { fontFamily: FONTS.heading, fontSize: 17, color: COLORS.surface },
  challengeProgressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  challengeProgressText: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.tintGreen },
  challengePct: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.lightGreen },
  challengeTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  challengeFill: { height: '100%', backgroundColor: COLORS.lightGreen, borderRadius: 3 },
  emptyChallengeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  emptyChallengeIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyChallengeTexts: { flex: 1, gap: 2 },
  emptyChallengeTitle: { fontFamily: FONTS.heading, fontSize: 14, color: COLORS.primary },
  emptyChallengeSub: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
  menuCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: SPACING.md,
    paddingVertical: 14,
  },
  menuRowBorder: {
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  menuIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuTexts: { flex: 1, gap: 2 },
  menuTitle: { fontFamily: FONTS.heading, fontSize: 15, color: COLORS.text },
  menuSub: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
});
