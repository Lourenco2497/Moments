import { Check } from 'lucide-react-native';
import { ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { COLORS, FONTS, RADIUS } from '@/theme/tokens';

interface ChipProps {
  label: string;
  active?: boolean;
  showCheck?: boolean;
  icon?: ReactNode;
  onPress?: () => void;
}

export function Chip({ label, active = false, showCheck = false, icon, onPress }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      style={[styles.chip, active ? styles.active : styles.inactive]}>
      {showCheck && active ? <Check size={14} color={COLORS.surface} /> : icon}
      <Text style={[styles.text, active ? styles.textActive : styles.textInactive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: RADIUS.sm,
    borderCurve: 'continuous',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  active: {
    backgroundColor: COLORS.primary,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  inactive: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  text: {
    fontFamily: FONTS.subheading,
    fontSize: 13,
  },
  textActive: {
    color: COLORS.surface,
  },
  textInactive: {
    color: COLORS.text,
  },
});
