import { RotateCcw } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

export default function PerfilScreen() {
  const user = useAppStore((s) => s.currentUser);
  const savedRouteIds = useAppStore((s) => s.savedRouteIds);
  const resetDemo = useAppStore((s) => s.resetDemo);

  if (!user) return null;

  return (
    <View style={styles.screen}>
      <AppHeader variant="brand" title="Perfil" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileCard}>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.handle}>
            {user.handle} · {user.location}
          </Text>
          <Text style={styles.bio}>{user.bio}</Text>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{user.stats.routesCompleted}</Text>
              <Text style={styles.statLabel}>Percursos</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{user.stats.momentsCount}</Text>
              <Text style={styles.statLabel}>Moments</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statValue}>{savedRouteIds.length}</Text>
              <Text style={styles.statLabel}>Guardados</Text>
            </View>
          </View>
        </View>

        <Pressable onPress={resetDemo} style={styles.resetBtn}>
          <RotateCcw size={16} color={COLORS.primary} />
          <Text style={styles.resetBtnText}>Repor dados de demonstração</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
  },
  name: { fontFamily: FONTS.heading, fontSize: 22, color: COLORS.text },
  handle: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.textMuted, marginTop: 2 },
  bio: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.text, marginTop: SPACING.sm, lineHeight: 20 },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  statBox: { alignItems: 'center' },
  statValue: { fontFamily: FONTS.heading, fontSize: 20, color: COLORS.primary },
  statLabel: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
  resetBtn: {
    marginTop: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.tintSoft,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  resetBtnText: { fontFamily: FONTS.subheading, fontSize: 14, color: COLORS.primary },
});
