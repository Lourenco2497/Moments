import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { ArrowLeft, Bell, Search, User } from 'lucide-react-native';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppStore } from '@/store/useAppStore';
import { BRAND_ASSETS } from '@/theme/assets';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

interface AppHeaderProps {
  variant?: 'brand' | 'back';
  title?: string;
  hideSearch?: boolean;
  hideProfile?: boolean;
  rightSlot?: ReactNode;
}

export function AppHeader({
  variant = 'brand',
  title,
  hideSearch = false,
  hideProfile = false,
  rightSlot,
}: AppHeaderProps) {
  const router = useRouter();
  const unreadCount = useAppStore((s) => s.notifications.filter((n) => !n.read).length);
  const avatarUri = useAppStore((s) => s.currentUser?.avatarUri);
  const avatarSource = avatarUri
    ? typeof avatarUri === 'number'
      ? avatarUri
      : { uri: avatarUri }
    : null;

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
            {avatarSource ? (
              <Image source={avatarSource} style={styles.avatarImg} contentFit="cover" />
            ) : (
              <User size={18} color={COLORS.surface} />
            )}
          </Pressable>
        ) : null}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Image source={BRAND_ASSETS.icon} style={styles.logoIcon} contentFit="contain" />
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
            {avatarSource ? (
              <Image source={avatarSource} style={styles.avatarImg} contentFit="cover" />
            ) : (
              <User size={18} color={COLORS.surface} />
            )}
          </Pressable>
        ) : null}
        {rightSlot}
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
  logoIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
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
    overflow: 'hidden',
  },
  avatarImg: {
    width: '100%',
    height: '100%',
  },
});
