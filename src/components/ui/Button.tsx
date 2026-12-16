import { ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { COLORS, FONTS, RADIUS } from '@/theme/tokens';

export type ButtonVariant =
  | 'primary'
  | 'outline'
  | 'destructive'
  | 'destructiveOutline'
  | 'subtle'
  | 'social';

export type ButtonSize = 'lg' | 'md' | 'sm';

interface ButtonProps {
  label: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

const HEIGHTS: Record<ButtonSize, number> = {
  lg: 52,
  md: 48,
  sm: 42,
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  disabled = false,
  style,
  accessibilityLabel,
}: ButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => [
        styles.base,
        { height: HEIGHTS[size] },
        styles[variant],
        pressed && !disabled && (variant === 'primary' ? styles.primaryPressed : styles.pressedOpacity),
        disabled && styles.disabled,
        style,
      ]}>
      {icon ? <View style={styles.iconWrap}>{icon}</View> : null}
      <Text style={[styles.label, labelVariantStyles[variant]]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: RADIUS.md,
    borderCurve: 'continuous',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: FONTS.heading,
    fontSize: 15,
  },
  primary: {
    backgroundColor: COLORS.primary,
  },
  primaryPressed: {
    backgroundColor: COLORS.primaryPressed,
  },
  outline: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  destructive: {
    backgroundColor: COLORS.danger,
  },
  destructiveOutline: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
  },
  subtle: {
    backgroundColor: COLORS.tintSoft,
  },
  social: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pressedOpacity: {
    opacity: 0.78,
  },
  disabled: {
    opacity: 0.5,
  },
});

const labelVariantStyles = StyleSheet.create({
  primary: { color: COLORS.surface },
  outline: { color: COLORS.primary },
  destructive: { color: COLORS.surface },
  destructiveOutline: { color: COLORS.danger },
  subtle: { color: COLORS.primary },
  social: { color: COLORS.text },
});
