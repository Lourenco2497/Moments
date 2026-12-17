import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Bookmark, Heart, MapPin, Share2, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatRelativeTime } from '@/components/ui/MomentCard';
import { TextInputField } from '@/components/ui/TextInputField';
import { momentsService } from '@/services/momentsService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

export default function MomentDetailScreen() {
  const { id, mode } = useLocalSearchParams<{ id: string; mode?: string }>();
  const router = useRouter();
  const [commentText, setCommentText] = useState('');

  const moments = useAppStore((s) => s.moments);
  const currentUser = useAppStore((s) => s.currentUser);
  const commentsByMomentId = useAppStore((s) => s.commentsByMomentId);
  const savedPlaceIds = useAppStore((s) => s.savedPlaceIds);
  const toggleLikeMoment = useAppStore((s) => s.toggleLikeMoment);
  const toggleSavePlace = useAppStore((s) => s.toggleSavePlace);
  const addComment = useAppStore((s) => s.addComment);
  const showToast = useAppStore((s) => s.showToast);

  const moment = useMemo(() => moments.find((m) => m.id === id) ?? null, [moments, id]);
  const comments = moment ? commentsByMomentId[moment.id] ?? [] : [];

  if (!moment) {
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <AppHeader variant="back" title="Momento" />
        <View style={{ padding: SPACING.md }}>
          <EmptyState title="Momento não encontrado" subtitle="Volta ao feed para explorar outras partilhas." />
        </View>
      </SafeAreaView>
    );
  }

  if (mode === 'story') {
    return (
      <SafeAreaView style={styles.storyScreen} edges={['top', 'bottom']}>
        <Image
          source={typeof moment.imageUri === 'number' ? moment.imageUri : { uri: moment.imageUri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
        />
        <View style={styles.storyScrim} />
        <View style={styles.storyTop}>
          <View style={styles.progressTrack}>
            <View style={styles.progressFill} />
          </View>
          <View style={styles.storyHeader}>
            <View style={styles.storyAuthor}>
              <View style={styles.storyAvatar}>
                <Text style={styles.storyAvatarText}>{moment.authorName[0]}</Text>
              </View>
              <View>
                <Text style={styles.storyHandle}>{moment.authorHandle}</Text>
                <Text style={styles.storyTime}>{formatRelativeTime(moment.createdAt)}</Text>
              </View>
            </View>
            <Pressable
              onPress={() => router.back()}
              style={styles.storyClose}
              accessibilityLabel="Fechar história">
              <X size={20} color={COLORS.surface} />
            </Pressable>
          </View>
        </View>

        <View style={styles.storyBottom}>
          <Text style={styles.storyTitle}>{moment.title}</Text>
          <Text style={styles.storyLoc}>{moment.locationName}</Text>
          <Button
            label="Ver detalhes do momento"
            onPress={() =>
              router.replace({ pathname: '/moment/[id]', params: { id: moment.id } })
            }
          />
        </View>
      </SafeAreaView>
    );
  }

  const placeKey = `place-${moment.id}`;
  const isSaved = savedPlaceIds.includes(placeKey);

  const handleShare = async () => {
    const msg = `${moment.title} — ${moment.locationName} (Moments Aveiro)`;
    try {
      await Share.share({ message: msg });
    } catch {
      await Clipboard.setStringAsync(msg);
      showToast('Ligação copiada');
    }
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;
    const created = await momentsService.addComment(
      moment.id,
      currentUser?.name ?? 'Explorador',
      currentUser?.handle ?? '@explorador',
      commentText
    );
    addComment(moment.id, created);
    setCommentText('');
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Momento da comunidade" />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {moment.media && moment.media.length > 1 ? (
          <View style={styles.galleryWrap}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.galleryStrip}>
              {moment.media.map((m, idx) => (
                <View key={m.id} style={styles.gallerySlide}>
                  <Image
                    source={typeof m.uri === 'number' ? m.uri : { uri: m.uri }}
                    style={styles.cover}
                    contentFit="cover"
                  />
                  <View style={styles.slideBadge}>
                    <Text style={styles.slideBadgeText}>
                      {m.type === 'video' ? 'Vídeo · ' : ''}
                      {idx + 1}/{moment.media?.length}
                    </Text>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        ) : (
          <Image
            source={typeof moment.imageUri === 'number' ? moment.imageUri : { uri: moment.imageUri }}
            style={styles.cover}
            contentFit="cover"
          />
        )}

        <View style={styles.metaRow}>
          <Text style={styles.author}>
            {moment.authorName} · {formatRelativeTime(moment.createdAt)}
          </Text>
          {moment.category ? <Text style={styles.catBadge}>{moment.category}</Text> : null}
        </View>

        <Text style={styles.title}>{moment.title}</Text>
        <Text style={styles.desc}>{moment.description}</Text>

        <View style={styles.locationRow}>
          <MapPin size={15} color={COLORS.primary} />
          <Text style={styles.locationLabel}>{moment.locationName}</Text>
        </View>

        <View style={styles.actionRow}>
          <Button
            label={`${moment.likesCount} gostos`}
            variant={moment.likedByMe ? 'primary' : 'outline'}
            size="sm"
            icon={
              <Heart
                size={15}
                color={moment.likedByMe ? COLORS.surface : COLORS.primary}
                fill={moment.likedByMe ? COLORS.surface : 'none'}
              />
            }
            onPress={() => toggleLikeMoment(moment.id)}
            style={{ flex: 1 }}
          />
          <Button
            label={isSaved ? 'Local guardado' : 'Guardar local'}
            variant="subtle"
            size="sm"
            icon={
              <Bookmark
                size={15}
                color={COLORS.primary}
                fill={isSaved ? COLORS.primary : 'none'}
              />
            }
            onPress={() => toggleSavePlace(placeKey)}
            style={{ flex: 1 }}
          />
          <Pressable onPress={handleShare} style={styles.shareIconBtn} accessibilityLabel="Partilhar">
            <Share2 size={18} color={COLORS.text} />
          </Pressable>
        </View>

        {moment.routeId ? (
          <Button
            label={`Ver percurso: ${moment.routeName ?? 'Aveiro'}`}
            variant="outline"
            onPress={() =>
              router.push({ pathname: '/route/[id]', params: { id: moment.routeId! } })
            }
          />
        ) : null}

        <View style={styles.commentsCard}>
          <Text style={styles.commentsTitle}>Comentários ({comments.length})</Text>
          {comments.length === 0 ? (
            <Text style={styles.emptyComments}>Ainda sem comentários neste momento.</Text>
          ) : (
            comments.map((cmt) => (
              <View key={cmt.id} style={styles.commentRow}>
                <Text style={styles.commentAuthor}>
                  {cmt.authorName} · {formatRelativeTime(cmt.createdAt)}
                </Text>
                <Text style={styles.commentText}>{cmt.text}</Text>
              </View>
            ))
          )}
          <TextInputField
            placeholder="Escreve um comentário..."
            value={commentText}
            onChangeText={setCommentText}
          />
          <Button
            label="Enviar comentário"
            size="sm"
            disabled={!commentText.trim()}
            onPress={handleAddComment}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  cover: { width: '100%', height: 260, borderRadius: RADIUS.lg, backgroundColor: COLORS.tintGreen },
  galleryWrap: { marginHorizontal: -SPACING.md },
  galleryStrip: { paddingHorizontal: SPACING.md, gap: 10 },
  gallerySlide: { width: 310, position: 'relative' },
  slideBadge: {
    position: 'absolute',
    right: 10,
    bottom: 10,
    backgroundColor: 'rgba(45, 50, 54, 0.82)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  slideBadgeText: { fontFamily: FONTS.heading, fontSize: 11, color: COLORS.surface },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  author: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.textMuted },
  catBadge: {
    fontFamily: FONTS.subheading,
    fontSize: 12,
    color: COLORS.primary,
    backgroundColor: COLORS.tintGreen,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  title: { fontFamily: FONTS.heading, fontSize: 22, color: COLORS.primary },
  desc: { fontFamily: FONTS.regular, fontSize: 15, color: COLORS.text, lineHeight: 22 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  locationLabel: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.primary },
  actionRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  shareIconBtn: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: 10,
  },
  commentsTitle: { fontFamily: FONTS.heading, fontSize: 16, color: COLORS.primary },
  emptyComments: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.textMuted },
  commentRow: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  commentAuthor: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.primary },
  commentText: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.text, marginTop: 2 },
  storyScreen: { flex: 1, backgroundColor: '#000', justifyContent: 'space-between' },
  storyScrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(0,0,0,0.32)' },
  storyTop: { padding: SPACING.md, gap: 12 },
  progressTrack: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.35)',
    borderRadius: RADIUS.pill,
    overflow: 'hidden',
  },
  progressFill: { width: '65%', height: '100%', backgroundColor: COLORS.surface },
  storyHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  storyAuthor: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  storyAvatar: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.pill,
    borderWidth: 2,
    borderColor: COLORS.lightGreen,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyAvatarText: { fontFamily: FONTS.heading, fontSize: 16, color: COLORS.surface },
  storyHandle: { fontFamily: FONTS.heading, fontSize: 15, color: COLORS.surface },
  storyTime: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.tintGreen },
  storyClose: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyBottom: { padding: SPACING.md, gap: 8 },
  storyTitle: { fontFamily: FONTS.heading, fontSize: 22, color: COLORS.surface },
  storyLoc: { fontFamily: FONTS.subheading, fontSize: 14, color: COLORS.tintGreen, marginBottom: 6 },
});
