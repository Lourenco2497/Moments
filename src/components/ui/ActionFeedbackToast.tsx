import { CheckCircle2 } from 'lucide-react-native';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

export function ActionFeedbackToast() {
  const toastMessage = useAppStore((s) => s.toastMessage);
  const showToast = useAppStore((s) => s.showToast);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => showToast(null), 2400);
    return () => clearTimeout(timer);
  }, [toastMessage, showToast]);

  if (!toastMessage) return null;

  return (
    <View
      pointerEvents="none"
      style={[styles.wrapper, { bottom: Math.max(insets.bottom, 16) + 64 }]}>
      <View style={styles.pill}>
        <CheckCircle2 size={16} color={COLORS.lightGreen} />
        <Text style={styles.text} numberOfLines={2}>
          {toastMessage}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: SPACING.md,
    right: SPACING.md,
    alignItems: 'center',
    zIndex: 999,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  text: {
    fontFamily: FONTS.subheading,
    fontSize: 13,
    color: COLORS.surface,
  },
});
