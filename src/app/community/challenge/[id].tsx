import { useLocalSearchParams } from 'expo-router';
import { Trophy, Users } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { communityService } from '@/services/communityService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { Challenge } from '@/types/models';

export default function ChallengeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [challenge, setChallenge] = useState<Challenge | null>(null);

  const joinedChallengeIds = useAppStore((s) => s.joinedChallengeIds);
  const toggleJoinChallenge = useAppStore((s) => s.toggleJoinChallenge);

  useEffect(() => {
    if (id) {
      communityService.getChallengeById(id).then((found) => setChallenge(found ?? null));
    }
  }, [id]);

  if (!challenge) {
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <AppHeader variant="back" title="Desafio" hideProfile />
        <View style={{ padding: SPACING.md }}>
          <EmptyState
            title="Desafio não encontrado"
            subtitle="Regressa ao separador Comunidade para consultar os desafios ativos."
          />
        </View>
      </SafeAreaView>
    );
  }

  const active = joinedChallengeIds.includes(challenge.id);
  const pct = Math.min(100, Math.round((challenge.progressKm / challenge.goalKm) * 100));

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Desafio comunitário" hideProfile />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.banner}>
          <View style={styles.pillRow}>
            <Trophy size={16} color={COLORS.accent} />
            <Text style={styles.pillText}>Faltam {challenge.daysLeft} dias</Text>
          </View>
          <Text style={styles.title}>{challenge.title}</Text>
          <Text style={styles.meta}>
            {challenge.progressKm.toLocaleString('pt-PT')} de{' '}
            {challenge.goalKm.toLocaleString('pt-PT')} km ({pct}%)
          </Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.max(6, pct)}%` }]} />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>Objetivo</Text>
          <Text style={styles.body}>{challenge.description}</Text>
          <View style={styles.metaRow}>
            <Users size={16} color={COLORS.primary} />
            <Text style={styles.participants}>
              {challenge.participantsCount + (active ? 1 : 0)} participantes inscritos
            </Text>
          </View>
        </View>

        <Button
          label={active ? 'A participar · Sair do desafio' : 'Participar no desafio'}
          variant={active ? 'outline' : 'primary'}
          size="lg"
          onPress={() => toggleJoinChallenge(challenge.id)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.md },
  banner: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 8,
  },
  pillRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pillText: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.accent },
  title: { fontFamily: FONTS.heading, fontSize: 22, color: COLORS.surface },
  meta: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.tintGreen },
  track: {
    height: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
    marginTop: 4,
  },
  fill: { height: '100%', backgroundColor: COLORS.lightGreen },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: 8,
  },
  heading: { fontFamily: FONTS.heading, fontSize: 16, color: COLORS.primary },
  body: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.text, lineHeight: 20 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  participants: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.textMuted },
});
