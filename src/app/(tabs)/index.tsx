import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { ModalDialog } from '@/components/ui/ModalDialog';
import { formatRelativeTime, MomentCard } from '@/components/ui/MomentCard';
import { TextInputField } from '@/components/ui/TextInputField';
import { momentsService } from '@/services/momentsService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { Moment } from '@/types/models';

const FEED_FILTERS = [
  'Para ti',
  'Perto da Barra',
  'Ciclismo',
  'Observação de fauna',
  'Em família',
  'Pôr do sol',
] as const;

export default function NovidadesScreen() {
  const router = useRouter();
  const moments = useAppStore((s) => s.moments);
  const currentUser = useAppStore((s) => s.currentUser);
  const savedRouteIds = useAppStore((s) => s.savedRouteIds);
  const commentsByMomentId = useAppStore((s) => s.commentsByMomentId);
  const toggleLikeMoment = useAppStore((s) => s.toggleLikeMoment);
  const toggleSaveRoute = useAppStore((s) => s.toggleSaveRoute);
  const addComment = useAppStore((s) => s.addComment);
  const showToast = useAppStore((s) => s.showToast);

  const [activeFilter, setActiveFilter] = useState<string>('Para ti');
  const [commentTarget, setCommentTarget] = useState<Moment | null>(null);
  const [commentText, setCommentText] = useState('');

  const publicMoments = useMemo(
    () => moments.filter((m) => m.visibility !== 'private'),
    [moments]
  );

  const filteredMoments = useMemo(() => {
    if (activeFilter === 'Para ti') return publicMoments;
    if (activeFilter === 'Perto da Barra') {
      return publicMoments.filter(
        (m) =>
          m.routeId === 'route-costa-nova' ||
          m.routeId === 'route-ciclovia-aveiro-barra' ||
          m.locationName.toLowerCase().includes('barra') ||
          m.locationName.toLowerCase().includes('costa nova')
      );
    }
    return publicMoments.filter((m) => m.category === activeFilter);
  }, [publicMoments, activeFilter]);

  const handleShare = async (moment: Moment) => {
    const shareMessage = `${moment.title} — ${moment.locationName} (Moments Aveiro)`;
    try {
      await Share.share({ message: shareMessage });
    } catch {
      await Clipboard.setStringAsync(shareMessage);
      showToast('Ligação copiada para partilhar');
    }
  };

  const handleSubmitComment = async () => {
    if (!commentTarget || !commentText.trim()) return;
    const authorName = currentUser?.name ?? 'Explorador';
    const authorHandle = currentUser?.handle ?? '@explorador';
    const created = await momentsService.addComment(
      commentTarget.id,
      authorName,
      authorHandle,
      commentText
    );
    addComment(commentTarget.id, created);
    setCommentText('');
  };

  const activeComments = commentTarget ? commentsByMomentId[commentTarget.id] ?? [] : [];

  return (
    <View style={styles.screen}>
      <AppHeader variant="brand" />

      <FlatList
        data={filteredMoments}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerSections}>
            <Text style={styles.sectionTitle}>Momentos da comunidade</Text>
            <Text style={styles.sectionSubtitle}>
              Descobre o que outros viram pelo caminho.
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.storyStrip}>
              {publicMoments.slice(0, 6).map((item) => {
                const initials = item.authorName
                  .split(' ')
                  .slice(0, 2)
                  .map((p) => p[0])
                  .join('')
                  .toUpperCase();
                return (
                  <Pressable
                    key={`story-${item.id}`}
                    onPress={() =>
                      router.push({
                        pathname: '/moment/[id]',
                        params: { id: item.id, mode: 'story' },
                      })
                    }
                    style={styles.storyCard}>
                    <Image
                      source={typeof item.imageUri === 'number' ? item.imageUri : { uri: item.imageUri }}
                      style={styles.storyImage}
                      contentFit="cover"
                    />
                    <View style={styles.storyBadge}>
                      <Text style={styles.storyBadgeText}>{initials}</Text>
                    </View>
                    <View style={styles.storyOverlay}>
                      <Text style={styles.storyLoc} numberOfLines={1}>
                        {item.locationName}
                      </Text>
                      <Text style={styles.storyTime}>{formatRelativeTime(item.createdAt)}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.aroundHeader}>
              <View style={styles.aroundTexts}>
                <Text style={styles.sectionTitle}>À tua volta</Text>
                <Text style={styles.sectionSubtitle}>Percursos e histórias da comunidade.</Text>
              </View>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterStrip}>
              {FEED_FILTERS.map((filter) => (
                <Chip
                  key={filter}
                  label={filter}
                  active={activeFilter === filter}
                  onPress={() => setActiveFilter(filter)}
                />
              ))}
            </ScrollView>
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: SPACING.md }} />}
        renderItem={({ item }) => (
          <MomentCard
            moment={item}
            routeSaved={item.routeId ? savedRouteIds.includes(item.routeId) : false}
            onPressCard={() =>
              router.push({ pathname: '/moment/[id]', params: { id: item.id } })
            }
            onToggleLike={() => toggleLikeMoment(item.id)}
            onPressComments={() => setCommentTarget(item)}
            onPressShare={() => handleShare(item)}
            onToggleSaveRoute={
              item.routeId ? () => toggleSaveRoute(item.routeId!) : undefined
            }
          />
        )}
        ListEmptyComponent={
          <EmptyState
            title="Ainda não há momentos neste filtro"
            subtitle="Experimenta outro filtro ou explora os percursos no mapa."
          />
        }
      />

      <ModalDialog
        visible={Boolean(commentTarget)}
        title="Comentários"
        onClose={() => {
          setCommentTarget(null);
          setCommentText('');
        }}>
        <Text style={styles.modalSubtitle}>{commentTarget?.title}</Text>
        <View style={styles.commentsList}>
          {activeComments.length === 0 ? (
            <Text style={styles.noComments}>
              Ainda sem comentários. Deixa a primeira nota sobre este local!
            </Text>
          ) : (
            activeComments.map((cmt) => (
              <View key={cmt.id} style={styles.commentItem}>
                <Text style={styles.commentAuthor}>
                  {cmt.authorName} · {formatRelativeTime(cmt.createdAt)}
                </Text>
                <Text style={styles.commentBody}>{cmt.text}</Text>
              </View>
            ))
          )}
        </View>
        <TextInputField
          label="O teu comentário"
          placeholder="Que boa vista sobre a ria!"
          value={commentText}
          onChangeText={setCommentText}
        />
        <Button
          label="Enviar comentário"
          onPress={handleSubmitComment}
          disabled={!commentText.trim()}
        />
      </ModalDialog>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  listContent: {
    padding: SPACING.md,
    paddingBottom: SPACING.xl,
  },
  headerSections: {
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontFamily: FONTS.heading,
    fontSize: 20,
    color: COLORS.primary,
  },
  sectionSubtitle: {
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  storyStrip: {
    paddingTop: SPACING.sm,
    gap: 10,
  },
  storyCard: {
    width: 146,
    height: 192,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: COLORS.tintGreen,
    position: 'relative',
  },
  storyImage: {
    width: '100%',
    height: '100%',
  },
  storyBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    width: 30,
    height: 30,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storyBadgeText: {
    fontFamily: FONTS.heading,
    fontSize: 11,
    color: COLORS.text,
  },
  storyOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 10,
    backgroundColor: 'rgba(13, 89, 49, 0.78)',
  },
  storyLoc: {
    fontFamily: FONTS.subheading,
    fontSize: 12,
    color: COLORS.surface,
  },
  storyTime: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.tintGreen,
  },
  aroundHeader: {
    marginTop: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  aroundTexts: {
    flex: 1,
  },
  filterStrip: {
    paddingTop: SPACING.sm,
    gap: 8,
  },
  modalSubtitle: {
    fontFamily: FONTS.subheading,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  commentsList: {
    gap: 8,
    maxHeight: 200,
  },
  noComments: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.textMuted,
  },
  commentItem: {
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  commentAuthor: {
    fontFamily: FONTS.subheading,
    fontSize: 12,
    color: COLORS.primary,
  },
  commentBody: {
    fontFamily: FONTS.regular,
    fontSize: 13,
    color: COLORS.text,
    marginTop: 2,
  },
});
