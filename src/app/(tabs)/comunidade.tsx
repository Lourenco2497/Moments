import { useRouter } from 'expo-router';
import { Calendar, Trophy, Users } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { MOCK_CHALLENGES, MOCK_EVENTS, MOCK_GROUPS } from '@/mocks/data';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

// shortcut: vista leve (stub) até definição de integrações/APIs externas para grupos e eventos
export default function ComunidadeScreen() {
  const router = useRouter();
  const challenge = MOCK_CHALLENGES[0];
  const joinedGroupIds = useAppStore((s) => s.joinedGroupIds);
  const rsvpEventIds = useAppStore((s) => s.rsvpEventIds);
  const joinedChallengeIds = useAppStore((s) => s.joinedChallengeIds);
  const toggleJoinGroup = useAppStore((s) => s.toggleJoinGroup);
  const toggleRsvpEvent = useAppStore((s) => s.toggleRsvpEvent);
  const toggleJoinChallenge = useAppStore((s) => s.toggleJoinChallenge);

  const challengeActive = joinedChallengeIds.includes(challenge.id);
  const pct = Math.min(100, Math.round((challenge.progressKm / challenge.goalKm) * 100));

  return (
    <View style={styles.screen}>
      <AppHeader variant="brand" title="Comunidade" hideSearch />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Pressable
          onPress={() =>
            router.push({
              pathname: '/community/challenge/[id]',
              params: { id: challenge.id },
            })
          }
          style={styles.challengeCard}>
          <View style={styles.row}>
            <Trophy size={18} color={COLORS.accent} />
            <Text style={styles.badge}>Desafio do mês · Faltam {challenge.daysLeft} dias</Text>
          </View>
          <Text style={styles.challengeTitle}>{challenge.title}</Text>
          <Text style={styles.challengeMeta}>
            {challenge.progressKm.toLocaleString('pt-PT')} de{' '}
            {challenge.goalKm.toLocaleString('pt-PT')} km ({pct}%)
          </Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${pct}%` }]} />
          </View>
          <Pressable
            onPress={(e) => {
              e.stopPropagation();
              toggleJoinChallenge(challenge.id);
            }}
            style={styles.challengeBtn}>
            <Text style={styles.challengeBtnText}>
              {challengeActive ? 'A participar no desafio' : 'Participar no desafio'}
            </Text>
          </Pressable>
        </Pressable>

        <Text style={styles.sectionTitle}>Grupos locais</Text>
        {MOCK_GROUPS.map((grp) => {
          const joined = joinedGroupIds.includes(grp.id);
          return (
            <Pressable
              key={grp.id}
              onPress={() =>
                router.push({ pathname: '/community/group/[id]', params: { id: grp.id } })
              }
              style={styles.card}>
              <View style={styles.cardRow}>
                <View style={styles.cardTexts}>
                  <View style={styles.row}>
                    <Users size={16} color={COLORS.primary} />
                    <Text style={styles.cardTitle}>{grp.name}</Text>
                  </View>
                  <Text style={styles.cardMeta}>
                    {grp.topic} · {grp.membersCount} membros
                  </Text>
                </View>
                <Pressable
                  onPress={(e) => {
                    e.stopPropagation();
                    toggleJoinGroup(grp.id);
                  }}
                  style={[styles.pillBtn, joined && styles.pillBtnActive]}>
                  <Text style={[styles.pillBtnText, joined && styles.pillBtnTextActive]}>
                    {joined ? 'Já participas' : 'Aderir'}
                  </Text>
                </Pressable>
              </View>
            </Pressable>
          );
        })}

        <Text style={styles.sectionTitle}>Próximos eventos</Text>
        {MOCK_EVENTS.map((evt) => {
          const going = rsvpEventIds.includes(evt.id);
          return (
            <Pressable
              key={evt.id}
              onPress={() =>
                router.push({ pathname: '/community/event/[id]', params: { id: evt.id } })
              }
              style={styles.card}>
              <View style={styles.cardRow}>
                <View style={styles.cardTexts}>
                  <View style={styles.row}>
                    <Calendar size={16} color={COLORS.primary} />
                    <Text style={styles.cardTitle}>{evt.title}</Text>
                  </View>
                  <Text style={styles.cardMeta}>
                    {evt.dateLabel} · {evt.place}
                  </Text>
                </View>
                <Pressable
                  onPress={(e) => {
                    e.stopPropagation();
                    toggleRsvpEvent(evt.id);
                  }}
                  style={[styles.pillBtn, going && styles.pillBtnActive]}>
                  <Text style={[styles.pillBtnText, going && styles.pillBtnTextActive]}>
                    {going ? 'Confirmado' : 'Participar'}
                  </Text>
                </Pressable>
              </View>
            </Pressable>
          );
        })}

        <Text style={styles.stubHint}>
          Pré-visualização leve de grupos e eventos locais em Aveiro (integração externa prevista no 2.º semestre).
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, paddingBottom: SPACING.xl },
  challengeCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
    gap: 6,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  badge: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.accent },
  challengeTitle: { fontFamily: FONTS.heading, fontSize: 18, color: COLORS.surface },
  challengeMeta: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.tintGreen },
  progressTrack: {
    height: 7,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
    marginTop: 4,
  },
  progressFill: { height: '100%', backgroundColor: COLORS.lightGreen },
  challengeBtn: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: RADIUS.md,
    marginTop: 8,
  },
  challengeBtnText: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.primary },
  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 17,
    color: COLORS.primary,
    marginBottom: SPACING.sm,
    marginTop: SPACING.xs,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  cardRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  cardTexts: { flex: 1 },
  cardTitle: { fontFamily: FONTS.subheading, fontSize: 15, color: COLORS.text, flex: 1 },
  cardMeta: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
  pillBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: COLORS.surface,
  },
  pillBtnActive: {
    backgroundColor: COLORS.tintSoft,
    borderColor: COLORS.primary,
  },
  pillBtnText: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.primary },
  pillBtnTextActive: { color: COLORS.primary },
  stubHint: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: SPACING.sm,
    lineHeight: 18,
  },
});
