import { Calendar, Trophy, Users } from 'lucide-react-native';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { MOCK_COMMUNITY_PREVIEW } from '@/mocks/data';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

// shortcut: vista leve (stub) até definição de integrações/APIs externas para grupos e eventos
export default function ComunidadeScreen() {
  const { challenge, groups, events } = MOCK_COMMUNITY_PREVIEW;

  return (
    <View style={styles.screen}>
      <AppHeader title="Comunidade" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.challengeCard}>
          <View style={styles.row}>
            <Trophy size={18} color={COLORS.accent} />
            <Text style={styles.badge}>Desafio ativo · Faltam {challenge.daysLeft} dias</Text>
          </View>
          <Text style={styles.challengeTitle}>{challenge.title}</Text>
          <Text style={styles.challengeMeta}>
            {challenge.progressKm} de {challenge.goalKm} km concluídos
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Grupos em Aveiro</Text>
        {groups.map((grp) => (
          <View key={grp.id} style={styles.card}>
            <View style={styles.row}>
              <Users size={16} color={COLORS.primary} />
              <Text style={styles.cardTitle}>{grp.name}</Text>
            </View>
            <Text style={styles.cardMeta}>
              {grp.topic} · {grp.members} membros
            </Text>
          </View>
        ))}

        <Text style={styles.sectionTitle}>Próximos eventos</Text>
        {events.map((evt) => (
          <View key={evt.id} style={styles.card}>
            <View style={styles.row}>
              <Calendar size={16} color={COLORS.primary} />
              <Text style={styles.cardTitle}>{evt.title}</Text>
            </View>
            <Text style={styles.cardMeta}>
              {evt.date} · {evt.place}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, paddingBottom: SPACING.lg },
  challengeCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginBottom: SPACING.lg,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  badge: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.accent },
  challengeTitle: { fontFamily: FONTS.heading, fontSize: 18, color: COLORS.surface, marginTop: 6 },
  challengeMeta: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.surfaceTint, marginTop: 4 },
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
  cardTitle: { fontFamily: FONTS.subheading, fontSize: 15, color: COLORS.text },
  cardMeta: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.textMuted, marginTop: 4 },
});
