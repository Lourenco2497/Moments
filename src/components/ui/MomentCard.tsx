import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { Bookmark, Heart, MapPin, MessageCircle, Share2 } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { Moment } from '@/types/models';

interface MomentCardProps {
  moment: Moment;
  routeSaved?: boolean;
  onPressCard?: () => void;
  onToggleLike: () => void;
  onPressComments: () => void;
  onPressShare: () => void;
  onToggleSaveRoute?: () => void;
}

export function formatRelativeTime(isoDate: string): string {
  const diffHours = Math.max(0, Math.floor((Date.now() - new Date(isoDate).getTime()) / 3600000));
  if (diffHours < 1) return 'agora';
  if (diffHours < 24) return `há ${diffHours} h`;
  const days = Math.floor(diffHours / 24);
  return days === 1 ? 'há 1 dia' : `há ${days} dias`;
}

export function MomentCard({
  moment,
  routeSaved = false,
  onPressCard,
  onToggleLike,
  onPressComments,
  onPressShare,
  onToggleSaveRoute,
}: MomentCardProps) {
  const initials = moment.authorName
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

  const handleLike = () => {
    if (process.env.EXPO_OS === 'ios') {
      Haptics.selectionAsync();
    }
    onToggleLike();
  };

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.authorRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.authorMeta}>
            <Text style={styles.authorName} numberOfLines={1}>
              {moment.authorName}
            </Text>
            <Text style={styles.authorHandle} numberOfLines={1}>
              {moment.authorHandle} · {formatRelativeTime(moment.createdAt)}
            </Text>
          </View>
        </View>
        {moment.category ? (
          <View style={styles.categoryPill}>
            <Text style={styles.categoryText}>{moment.category}</Text>
          </View>
        ) : null}
      </View>

      <Pressable onPress={onPressCard} style={styles.imageWrap}>
        <Image
          source={typeof moment.imageUri === 'number' ? moment.imageUri : { uri: moment.imageUri }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
        <View style={styles.locationOverlay}>
          <MapPin size={13} color={COLORS.surface} />
          <Text style={styles.locationText} numberOfLines={1}>
            {moment.locationName}
          </Text>
        </View>
        {onToggleSaveRoute ? (
          <Pressable
            onPress={onToggleSaveRoute}
            style={styles.bookmarkOverlay}
            accessibilityLabel="Guardar percurso">
            <Bookmark
              size={16}
              color={COLORS.primary}
              fill={routeSaved ? COLORS.primary : 'none'}
            />
          </Pressable>
        ) : null}
      </Pressable>

      <View style={styles.body}>
        <Pressable onPress={onPressCard}>
          <Text style={styles.title}>{moment.title}</Text>
          <Text style={styles.desc}>{moment.description}</Text>
        </Pressable>

        <View style={styles.actionsRow}>
          <View style={styles.socialGroup}>
            <Pressable onPress={handleLike} style={styles.actionBtn} accessibilityLabel="Gostar">
              <Heart
                size={18}
                color={moment.likedByMe ? COLORS.danger : COLORS.textMuted}
                fill={moment.likedByMe ? COLORS.danger : 'none'}
              />
              <Text style={styles.actionCount}>{moment.likesCount}</Text>
            </Pressable>

            <Pressable
              onPress={onPressComments}
              style={styles.actionBtn}
              accessibilityLabel="Comentários">
              <MessageCircle size={18} color={COLORS.textMuted} />
              <Text style={styles.actionCount}>{moment.commentsCount}</Text>
            </Pressable>

            <Pressable onPress={onPressShare} style={styles.actionBtn} accessibilityLabel="Partilhar">
              <Share2 size={17} color={COLORS.textMuted} />
            </Pressable>
          </View>

          {onToggleSaveRoute ? (
            <Pressable
              onPress={onToggleSaveRoute}
              style={[styles.saveChip, routeSaved && styles.saveChipActive]}>
              <Text style={[styles.saveChipText, routeSaved && styles.saveChipTextActive]}>
                {routeSaved ? 'Guardado' : 'Guardar percurso'}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    overflow: 'hidden',
  },
  header: {
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.tintGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: FONTS.heading,
    fontSize: 13,
    color: COLORS.primary,
  },
  authorMeta: {
    flex: 1,
  },
  authorName: {
    fontFamily: FONTS.heading,
    fontSize: 14,
    color: COLORS.text,
  },
  authorHandle: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  categoryPill: {
    backgroundColor: COLORS.tintSoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  categoryText: {
    fontFamily: FONTS.subheading,
    fontSize: 11,
    color: COLORS.primary,
  },
  imageWrap: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 220,
    backgroundColor: COLORS.tintGreen,
  },
  locationOverlay: {
    position: 'absolute',
    left: 12,
    bottom: 12,
    maxWidth: '72%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(45, 50, 54, 0.82)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  locationText: {
    fontFamily: FONTS.subheading,
    fontSize: 12,
    color: COLORS.surface,
  },
  bookmarkOverlay: {
    position: 'absolute',
    right: 12,
    top: 12,
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    padding: SPACING.md,
    gap: 12,
  },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 16,
    color: COLORS.text,
  },
  desc: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
    lineHeight: 20,
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  socialGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 4,
  },
  actionCount: {
    fontFamily: FONTS.subheading,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  saveChip: {
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
  },
  saveChipActive: {
    backgroundColor: COLORS.tintGreen,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  saveChipText: {
    fontFamily: FONTS.subheading,
    fontSize: 12,
    color: COLORS.text,
  },
  saveChipTextActive: {
    color: COLORS.primary,
  },
});
