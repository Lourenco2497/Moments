import { useRouter } from 'expo-router';
import { Bell } from 'lucide-react-native';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { formatRelativeTime } from '@/components/ui/MomentCard';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

export default function NotificationsScreen() {
  const router = useRouter();
  const notifications = useAppStore((s) => s.notifications);
  const markAllNotificationsRead = useAppStore((s) => s.markAllNotificationsRead);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Notificações" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.topRow}>
          <Text style={styles.heading}>Atividade recente</Text>
          <Button
            label="Marcar tudo como lido"
            variant="subtle"
            size="sm"
            onPress={markAllNotificationsRead}
          />
        </View>

        {notifications.map((n) => (
          <Pressable
            key={n.id}
            onPress={() => {
              if (n.targetType === 'moment' && n.targetId) {
                router.push({ pathname: '/moment/[id]', params: { id: n.targetId } });
              } else if (n.targetType === 'route' && n.targetId) {
                router.push({ pathname: '/route/[id]', params: { id: n.targetId } });
              } else {
                router.push('/(tabs)/comunidade');
              }
            }}
            style={[styles.card, !n.read && styles.unreadCard]}>
            <View style={styles.iconWrap}>
              <Bell size={16} color={COLORS.primary} />
            </View>
            <View style={styles.texts}>
              <Text style={styles.title}>{n.title}</Text>
              <Text style={styles.body}>{n.body}</Text>
              <Text style={styles.time}>{formatRelativeTime(n.createdAt)}</Text>
            </View>
            {!n.read ? <View style={styles.dot} /> : null}
          </Pressable>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.sm },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  heading: { fontFamily: FONTS.heading, fontSize: 18, color: COLORS.primary },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  unreadCard: {
    backgroundColor: COLORS.tintSoft,
    borderColor: COLORS.secondary,
  },
  iconWrap: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.tintGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: 3 },
  title: { fontFamily: FONTS.heading, fontSize: 14, color: COLORS.text },
  body: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.textMuted, lineHeight: 19 },
  time: { fontFamily: FONTS.body, fontSize: 11, color: COLORS.primary },
  dot: {
    width: 8,
    height: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.primary,
    marginTop: 6,
  },
});
