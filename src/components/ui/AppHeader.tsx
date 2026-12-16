import { useRouter } from 'expo-router';
import { ArrowLeft, Bell, Search, User } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

interface AppHeaderProps {
  variant?: 'brand' | 'back';
  title?: string;
  hideSearch?: boolean;
  hideProfile?: boolean;
}

export function AppHeader({
  variant = 'brand',
  title,
  hideSearch = false,
  hideProfile = false,
}: AppHeaderProps) {
  const router = useRouter();
  const unreadCount = useAppStore((s) => s.notifications.filter((n) => !n.read).length);

  if (variant === 'back') {
    return (
      <View style={styles.container}>
        <View style={styles.left}>
          <Pressable
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/(tabs)'))}
            style={styles.backBtn}
            accessibilityLabel="Voltar">
            <ArrowLeft size={20} color={COLORS.primary} />
          </Pressable>
          {title ? (
            <Text style={styles.backTitle} numberOfLines={1}>
              {title}
            </Text>
          ) : null}
        </View>
        {!hideProfile ? (
          <Pressable
            onPress={() => router.push('/(tabs)/perfil')}
            style={styles.avatar}
            accessibilityLabel="Ir para o perfil">
            <User size={18} color={COLORS.surface} />
          </Pressable>
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoText}>M</Text>
        </View>
        {title ? (
          <Text style={styles.brandTitle} numberOfLines={1}>
            {title}
          </Text>
        ) : null}
      </View>

      <View style={styles.actions}>
        {!hideSearch ? (
          <Pressable
            onPress={() => router.push('/search')}
            style={styles.iconBtn}
            accessibilityLabel="Pesquisar">
            <Search size={20} color={COLORS.text} />
          </Pressable>
        ) : null}
        <Pressable
          onPress={() => router.push('/notifications')}
          style={styles.iconBtn}
          accessibilityLabel="Notificações">
          <Bell size={20} color={COLORS.text} />
          {unreadCount > 0 ? <View style={styles.dot} /> : null}
        </Pressable>
        {!hideProfile ? (
          <Pressable
            onPress={() => router.push('/(tabs)/perfil')}
            style={styles.avatar}
            accessibilityLabel="Perfil">
            <User size={18} color={COLORS.surface} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 62,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  left: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    borderCurve: 'continuous',
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontFamily: FONTS.brand,
    fontSize: 20,
    color: COLORS.surface,
  },
  brandTitle: {
    fontFamily: FONTS.heading,
    fontSize: 18,
    color: COLORS.primary,
    flex: 1,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backTitle: {
    fontFamily: FONTS.subheading,
    fontSize: 17,
    color: COLORS.primary,
    flex: 1,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.lightGreen,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
