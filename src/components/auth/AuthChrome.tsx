import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BRAND_ASSETS } from '@/theme/assets';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

interface AuthHeroBannerProps {
  tone: 'green' | 'amber';
  title: string;
  subtitle: string;
}

export function AuthHeroBanner({ tone, title, subtitle }: AuthHeroBannerProps) {
  return (
    <View
      style={[
        styles.heroBanner,
        tone === 'green' ? styles.heroGreen : styles.heroAmber,
      ]}>
      <View style={styles.heroLeft}>
        <Image source={BRAND_ASSETS.logo} style={styles.logo} contentFit="contain" />
        <Text style={styles.heroTitle}>{title}</Text>
        <Text style={styles.heroSubtitle}>{subtitle}</Text>
      </View>
      <Image
        source={BRAND_ASSETS.trailIllustration}
        style={styles.heroArt}
        contentFit="contain"
      />
    </View>
  );
}

interface AuthModeTabsProps {
  active: 'login' | 'register';
  onSelect: (mode: 'login' | 'register') => void;
}

export function AuthModeTabs({ active, onSelect }: AuthModeTabsProps) {
  const handlePress = (mode: 'login' | 'register') => {
    if (mode === active) return;
    if (process.env.EXPO_OS === 'ios') {
      Haptics.selectionAsync();
    }
    onSelect(mode);
  };

  return (
    <View style={styles.tabsRow}>
      <Pressable
        onPress={() => handlePress('login')}
        style={[styles.tabBtn, active === 'login' ? styles.tabActive : styles.tabInactive]}>
        <Text
          style={[
            styles.tabLabel,
            active === 'login' ? styles.tabLabelActive : styles.tabLabelInactive,
          ]}>
          Entrar
        </Text>
      </Pressable>

      <Pressable
        onPress={() => handlePress('register')}
        style={[styles.tabBtn, active === 'register' ? styles.tabActive : styles.tabInactive]}>
        <Text
          style={[
            styles.tabLabel,
            active === 'register' ? styles.tabLabelActive : styles.tabLabelInactive,
          ]}>
          Registar
        </Text>
      </Pressable>
    </View>
  );
}

interface SocialAuthSectionProps {
  onContinueWith: (provider: 'Google' | 'Apple') => void;
  disabled?: boolean;
}

export function SocialAuthSection({ onContinueWith, disabled = false }: SocialAuthSectionProps) {
  return (
    <View style={styles.socialWrap}>
      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>ou continua com</Text>
        <View style={styles.dividerLine} />
      </View>

      <Pressable
        disabled={disabled}
        onPress={() => onContinueWith('Google')}
        style={({ pressed }) => [styles.socialBtn, pressed && styles.socialPressed]}>
        <Image source={BRAND_ASSETS.googleIcon} style={styles.socialIcon} contentFit="contain" />
        <Text style={styles.socialLabel}>Continuar com Google</Text>
      </Pressable>

      <Pressable
        disabled={disabled}
        onPress={() => onContinueWith('Apple')}
        style={({ pressed }) => [styles.socialBtn, pressed && styles.socialPressed]}>
        <Image source={BRAND_ASSETS.appleIcon} style={styles.socialIcon} contentFit="contain" />
        <Text style={styles.socialLabel}>Continuar com Apple</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  heroBanner: {
    borderRadius: RADIUS.xl,
    borderCurve: 'continuous',
    padding: SPACING.md,
    minHeight: 164,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  heroGreen: {
    backgroundColor: 'rgba(158, 209, 107, 0.22)',
  },
  heroAmber: {
    backgroundColor: 'rgba(255, 175, 66, 0.20)',
  },
  heroLeft: {
    width: '60%',
    gap: 6,
    zIndex: 2,
  },
  logo: {
    width: 112,
    height: 30,
    marginBottom: 4,
  },
  heroTitle: {
    fontFamily: FONTS.heading,
    fontSize: 25,
    lineHeight: 29,
    color: COLORS.primary,
  },
  heroSubtitle: {
    fontFamily: FONTS.subheading,
    fontSize: 13,
    lineHeight: 18,
    color: COLORS.text,
  },
  heroArt: {
    position: 'absolute',
    right: -12,
    top: -12,
    width: 176,
    height: 188,
  },
  tabsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  tabBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabActive: {
    backgroundColor: COLORS.primary,
  },
  tabInactive: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  tabLabel: {
    fontFamily: FONTS.heading,
    fontSize: 15,
  },
  tabLabelActive: {
    color: COLORS.surface,
  },
  tabLabelInactive: {
    color: COLORS.primary,
  },
  socialWrap: {
    gap: 10,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 2,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    fontFamily: FONTS.subheading,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  socialBtn: {
    height: 48,
    borderRadius: RADIUS.md,
    borderCurve: 'continuous',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  socialPressed: {
    backgroundColor: COLORS.tintSoft,
  },
  socialIcon: {
    width: 20,
    height: 20,
  },
  socialLabel: {
    fontFamily: FONTS.heading,
    fontSize: 14,
    color: COLORS.text,
  },
});
