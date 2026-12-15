import { Heart, MapPin, MessageCircle } from 'lucide-react-native';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

export default function NovidadesScreen() {
  const moments = useAppStore((s) => s.moments);
  const toggleLikeMoment = useAppStore((s) => s.toggleLikeMoment);

  return (
    <View style={styles.screen}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Momentos da comunidade</Text>
        <Text style={styles.sectionSubtitle}>Descobre o que outros viram pelo caminho.</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.strip}>
          {moments.map((item) => (
            <View key={`strip-${item.id}`} style={styles.storyCard}>
              <Image source={{ uri: item.imageUri }} style={styles.storyImage} />
              <View style={styles.storyOverlay}>
                <Text style={styles.storyLoc} numberOfLines={1}>
                  {item.locationName}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>

        <Text style={[styles.sectionTitle, { marginTop: SPACING.lg }]}>À tua volta</Text>
        <Text style={styles.sectionSubtitle}>Percursos e histórias da comunidade.</Text>

        {moments.map((item) => (
          <View key={item.id} style={styles.postCard}>
            <View style={styles.postHeader}>
              <View>
                <Text style={styles.authorName}>{item.authorName}</Text>
                <Text style={styles.authorMeta}>{item.authorHandle}</Text>
              </View>
              <View style={styles.routeTag}>
                <MapPin size={12} color={COLORS.primary} />
                <Text style={styles.routeTagText} numberOfLines={1}>
                  {item.locationName}
                </Text>
              </View>
            </View>

            <Image source={{ uri: item.imageUri }} style={styles.postImage} />

            <View style={styles.postBody}>
              <Text style={styles.postTitle}>{item.title}</Text>
              <Text style={styles.postDesc}>{item.description}</Text>

              <View style={styles.postActions}>
                <Pressable
                  onPress={() => toggleLikeMoment(item.id)}
                  style={styles.actionBtn}
                  accessibilityLabel="Gostar">
                  <Heart
                    size={18}
                    color={item.likedByMe ? COLORS.danger : COLORS.textMuted}
                    fill={item.likedByMe ? COLORS.danger : 'none'}
                  />
                  <Text style={styles.actionText}>{item.likesCount}</Text>
                </Pressable>
                <View style={styles.actionBtn}>
                  <MessageCircle size={18} color={COLORS.textMuted} />
                  <Text style={styles.actionText}>{item.commentsCount}</Text>
                </View>
              </View>
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, paddingBottom: SPACING.lg },
  sectionTitle: { fontFamily: FONTS.heading, fontSize: 20, color: COLORS.primary },
  sectionSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
    marginBottom: SPACING.sm,
  },
  strip: { marginTop: SPACING.xs },
  storyCard: {
    width: 146,
    height: 190,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    marginRight: SPACING.sm,
    backgroundColor: COLORS.surfaceTint,
  },
  storyImage: { width: '100%', height: '100%' },
  storyOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: SPACING.sm,
    backgroundColor: 'rgba(13, 89, 49, 0.72)',
  },
  storyLoc: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.surface },
  postCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: SPACING.md,
    overflow: 'hidden',
  },
  postHeader: {
    padding: SPACING.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  authorName: { fontFamily: FONTS.subheading, fontSize: 14, color: COLORS.text },
  authorMeta: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
  routeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surfaceTint,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
    maxWidth: 170,
  },
  routeTagText: { fontFamily: FONTS.subheading, fontSize: 11, color: COLORS.primary },
  postImage: { width: '100%', height: 210, backgroundColor: COLORS.surfaceTint },
  postBody: { padding: SPACING.md },
  postTitle: { fontFamily: FONTS.heading, fontSize: 16, color: COLORS.text },
  postDesc: {
    fontFamily: FONTS.regular,
    fontSize: 14,
    color: COLORS.textMuted,
    marginTop: 4,
    lineHeight: 20,
  },
  postActions: { flexDirection: 'row', gap: SPACING.md, marginTop: SPACING.md },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  actionText: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.textMuted },
});
