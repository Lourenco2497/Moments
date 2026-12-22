import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Image as ImageIcon, Plus } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { ModalDialog } from '@/components/ui/ModalDialog';
import { formatRelativeTime, MomentCard } from '@/components/ui/MomentCard';
import { TextInputField } from '@/components/ui/TextInputField';
import { MOCK_ROUTES } from '@/mocks/data';
import { MOCK_IMAGES, MockImageKey } from '@/mocks/images';
import { NetworkError } from '@/services/apiClient';
import { momentsService } from '@/services/momentsService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { fromLatLng, interpolatePointAlongLine, lineToLatLngs } from '@/types/geo';
import { Moment } from '@/types/models';
import { generateMapThumbnail } from '@/utils/thumbnailGenerator';

const FEED_FILTERS = [
  'Para ti',
  'Perto da Barra',
  'Ciclismo',
  'Observação de fauna',
  'Em família',
  'Pôr do sol',
] as const;

const POST_CATEGORIES = [
  'Paisagem',
  'Ciclismo',
  'Observação de fauna',
  'Em família',
  'Pôr do sol',
  'Caminhada',
] as const;

const POST_PHOTO_OPTIONS: { key: MockImageKey; label: string }[] = [
  { key: 'passadicos', label: 'Passadiços' },
  { key: 'costaNova', label: 'Costa Nova' },
  { key: 'sunset', label: 'Pôr do sol' },
  { key: 'flamingos', label: 'Flamingos' },
  { key: 'bicicleta', label: 'Bicicleta' },
  { key: 'salinas', label: 'Salinas' },
  { key: 'farol', label: 'Farol' },
  { key: 'dunas', label: 'Dunas' },
  { key: 'bioria', label: 'BioRia' },
  { key: 'parque', label: 'Parque' },
];

export default function NovidadesScreen() {
  const router = useRouter();
  const moments = useAppStore((s) => s.moments);
  const currentUser = useAppStore((s) => s.currentUser);
  const demoFlags = useAppStore((s) => s.demoFlags);
  const savedRouteIds = useAppStore((s) => s.savedRouteIds);
  const commentsByMomentId = useAppStore((s) => s.commentsByMomentId);
  const toggleLikeMoment = useAppStore((s) => s.toggleLikeMoment);
  const toggleSaveRoute = useAppStore((s) => s.toggleSaveRoute);
  const addComment = useAppStore((s) => s.addComment);
  const addMoment = useAppStore((s) => s.addMoment);
  const showToast = useAppStore((s) => s.showToast);

  const [activeFilter, setActiveFilter] = useState<string>('Para ti');
  const [commentTarget, setCommentTarget] = useState<Moment | null>(null);
  const [commentText, setCommentText] = useState('');

  const [createVisible, setCreateVisible] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postDescription, setPostDescription] = useState('');
  const [postRouteId, setPostRouteId] = useState<string>(MOCK_ROUTES[0].id);
  const [postCategory, setPostCategory] = useState<string>('Paisagem');
  const [postPhotoKey, setPostPhotoKey] = useState<MockImageKey>('passadicos');
  const [postPhotoUri, setPostPhotoUri] = useState<string | undefined>(undefined);
  const [postTitleError, setPostTitleError] = useState('');
  const [postSubmitError, setPostSubmitError] = useState('');
  const [postSubmitting, setPostSubmitting] = useState(false);

  const publicRouteMoments = useMemo(
    () => moments.filter((m) => m.visibility !== 'private'),
    [moments]
  );

  const feedPosts = useMemo(
    () => moments.filter((m) => m.visibility !== 'private' && m.source !== 'walk'),
    [moments]
  );

  const featuredRoutes = useMemo(() => {
    return MOCK_ROUTES.map((route) => ({
      route,
      momentsCount: publicRouteMoments.filter((m) => m.routeId === route.id).length,
    }));
  }, [publicRouteMoments]);

  const filteredMoments = useMemo(() => {
    if (activeFilter === 'Para ti') return feedPosts;
    if (activeFilter === 'Perto da Barra') {
      return feedPosts.filter(
        (m) =>
          m.routeId === 'route-costa-nova' ||
          m.routeId === 'route-ciclovia-aveiro-barra' ||
          m.locationName.toLowerCase().includes('barra') ||
          m.locationName.toLowerCase().includes('costa nova')
      );
    }
    return feedPosts.filter((m) => m.category === activeFilter);
  }, [feedPosts, activeFilter]);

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

  const handlePickPostPhoto = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showToast('Escolhe uma das fotografias de Aveiro abaixo');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 0.7,
      });
      if (!res.canceled && res.assets[0]?.uri) {
        setPostPhotoUri(res.assets[0].uri);
      }
    } catch {
      showToast('Escolhe uma das fotografias de Aveiro abaixo');
    }
  };

  const handlePublishPost = async () => {
    const cleanTitle = postTitle.trim();
    if (!cleanTitle) {
      setPostTitleError('Dá um título curto à tua publicação.');
      return;
    }

    const selectedRoute = MOCK_ROUTES.find((r) => r.id === postRouteId) ?? MOCK_ROUTES[0];
    const coords = lineToLatLngs(selectedRoute.geometry);
    const midpoint = interpolatePointAlongLine(coords, 0.5) ?? {
      latitude: 40.6694,
      longitude: -8.6363,
    };
    const imageUri = postPhotoUri ?? MOCK_IMAGES[postPhotoKey];

    setPostTitleError('');
    setPostSubmitError('');
    setPostSubmitting(true);

    try {
      const thumbnailUri =
        typeof imageUri === 'string' ? await generateMapThumbnail(imageUri) : undefined;

      const created = await momentsService.createMoment(
        {
          title: cleanTitle,
          description:
            postDescription.trim() ||
            `Partilhado na comunidade junto a ${selectedRoute.title}.`,
          imageUri,
          thumbnailUri,
          mediaType: 'photo',
          authorId: currentUser?.id ?? 'user-joao',
          authorName: currentUser?.name ?? 'João Martins',
          authorHandle: currentUser?.handle ?? '@joaomartins',
          routeId: selectedRoute.id,
          routeName: selectedRoute.title,
          locationName: selectedRoute.title,
          geometry: fromLatLng(midpoint),
          category: postCategory,
          visibility: 'public',
          source: 'feed',
        },
        demoFlags
      );

      addMoment(created);
      showToast('Publicação adicionada ao feed');

      if (activeFilter !== 'Para ti') {
        const matchesBarra =
          activeFilter === 'Perto da Barra' &&
          (created.routeId === 'route-costa-nova' ||
            created.routeId === 'route-ciclovia-aveiro-barra' ||
            created.locationName.toLowerCase().includes('barra') ||
            created.locationName.toLowerCase().includes('costa nova'));
        if (!matchesBarra && created.category !== activeFilter) {
          setActiveFilter('Para ti');
        }
      }

      setPostTitle('');
      setPostDescription('');
      setPostRouteId(MOCK_ROUTES[0].id);
      setPostCategory('Paisagem');
      setPostPhotoKey('passadicos');
      setPostPhotoUri(undefined);
      setCreateVisible(false);
    } catch (err) {
      if (err instanceof NetworkError) {
        setPostSubmitError('Sem ligação simulada. Verifica as opções QA e tenta novamente.');
      } else {
        setPostSubmitError('Ocorreu um erro ao publicar. Tenta novamente.');
      }
    } finally {
      setPostSubmitting(false);
    }
  };

  const activeComments = commentTarget ? commentsByMomentId[commentTarget.id] ?? [] : [];
  const postPreviewSource = postPhotoUri ? { uri: postPhotoUri } : MOCK_IMAGES[postPhotoKey];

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
            <Text style={styles.sectionTitle}>Percursos em destaque</Text>
            <Text style={styles.sectionSubtitle}>
              Explora os trilhos e locais mais ativos de Aveiro.
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.featuredStrip}>
              {featuredRoutes.map(({ route, momentsCount }) => (
                <Pressable
                  key={`featured-${route.id}`}
                  onPress={() =>
                    router.push({
                      pathname: '/route/[id]',
                      params: { id: route.id },
                    })
                  }
                  style={styles.featuredCard}>
                  <Image
                    source={MOCK_IMAGES[route.coverKey as MockImageKey] ?? MOCK_IMAGES.passadicos}
                    style={styles.featuredImage}
                    contentFit="cover"
                  />
                  <View style={styles.featuredBadge}>
                    <Text style={styles.featuredBadgeText}>
                      {route.distanceKm.toFixed(1).replace('.', ',')} km · {route.difficulty}
                    </Text>
                  </View>
                  <View style={styles.featuredOverlay}>
                    <Text style={styles.featuredTitle} numberOfLines={2}>
                      {route.title}
                    </Text>
                    <Text style={styles.featuredMeta} numberOfLines={1}>
                      {route.area} · {momentsCount}{' '}
                      {momentsCount === 1 ? 'momento' : 'momentos'}
                    </Text>
                  </View>
                </Pressable>
              ))}
            </ScrollView>

            <View style={styles.aroundHeader}>
              <View style={styles.aroundTexts}>
                <Text style={styles.sectionTitle}>À tua volta</Text>
                <Text style={styles.sectionSubtitle}>Publicações recentes da comunidade.</Text>
              </View>
              <Pressable
                onPress={() => {
                  setPostTitleError('');
                  setPostSubmitError('');
                  setCreateVisible(true);
                }}
                style={styles.publishBtn}
                accessibilityRole="button"
                accessibilityLabel="Criar nova publicação">
                <Plus size={15} color={COLORS.surface} />
                <Text style={styles.publishBtnText}>Publicar</Text>
              </Pressable>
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
            subtitle="Experimenta outro filtro ou cria a primeira publicação acima."
          />
        }
      />

      {/* New Post Modal (Demo) */}
      <ModalDialog
        visible={createVisible}
        title="Nova publicação"
        onClose={() => {
          if (!postSubmitting) {
            setCreateVisible(false);
            setPostTitleError('');
            setPostSubmitError('');
          }
        }}>
        <Text style={styles.modalSubtitle}>
          Partilha um momento diretamente no feed da comunidade (modo demonstração).
        </Text>

        <View style={styles.photoPreviewWrap}>
          <Image source={postPreviewSource} style={styles.photoPreview} contentFit="cover" />
        </View>

        <Button
          label="Escolher foto da galeria"
          variant="outline"
          size="sm"
          icon={<ImageIcon size={15} color={COLORS.primary} />}
          onPress={handlePickPostPhoto}
        />

        <View style={styles.presetGrid}>
          {POST_PHOTO_OPTIONS.map((opt) => {
            const selected = !postPhotoUri && postPhotoKey === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => {
                  setPostPhotoUri(undefined);
                  setPostPhotoKey(opt.key);
                }}
                style={[styles.presetThumbWrap, selected && styles.presetThumbActive]}>
                <Image
                  source={MOCK_IMAGES[opt.key]}
                  style={styles.presetThumb}
                  contentFit="cover"
                />
              </Pressable>
            );
          })}
        </View>

        <TextInputField
          label="Título"
          placeholder="Ex.: Luz dourada junto à ria"
          value={postTitle}
          onChangeText={(text) => {
            setPostTitle(text);
            if (postTitleError) setPostTitleError('');
          }}
          error={postTitleError}
        />

        <TextInputField
          label="Descrição (opcional)"
          placeholder="Conta o que encontraste pelo caminho..."
          value={postDescription}
          onChangeText={setPostDescription}
          multiline
        />

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Percurso associado</Text>
          <View style={styles.chipsWrap}>
            {MOCK_ROUTES.map((route) => (
              <Chip
                key={route.id}
                label={route.title}
                active={postRouteId === route.id}
                onPress={() => setPostRouteId(route.id)}
              />
            ))}
          </View>
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.fieldLabel}>Categoria</Text>
          <View style={styles.chipsWrap}>
            {POST_CATEGORIES.map((cat) => (
              <Chip
                key={cat}
                label={cat}
                active={postCategory === cat}
                onPress={() => setPostCategory(cat)}
              />
            ))}
          </View>
        </View>

        {postSubmitError ? <Text style={styles.submitError}>{postSubmitError}</Text> : null}

        <Button
          label={postSubmitting ? 'A publicar...' : 'Publicar no feed'}
          disabled={postSubmitting}
          onPress={handlePublishPost}
        />
      </ModalDialog>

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
  featuredStrip: {
    paddingTop: SPACING.sm,
    gap: 10,
  },
  featuredCard: {
    width: 168,
    height: 196,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: COLORS.tintGreen,
    position: 'relative',
  },
  featuredImage: {
    width: '100%',
    height: '100%',
  },
  featuredBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
  },
  featuredBadgeText: {
    fontFamily: FONTS.heading,
    fontSize: 10,
    color: COLORS.primary,
  },
  featuredOverlay: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 10,
    backgroundColor: 'rgba(13, 89, 49, 0.84)',
    gap: 2,
  },
  featuredTitle: {
    fontFamily: FONTS.heading,
    fontSize: 13,
    lineHeight: 17,
    color: COLORS.surface,
  },
  featuredMeta: {
    fontFamily: FONTS.regular,
    fontSize: 11,
    color: COLORS.tintGreen,
  },
  aroundHeader: {
    marginTop: SPACING.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  aroundTexts: {
    flex: 1,
  },
  publishBtn: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  publishBtnText: {
    fontFamily: FONTS.heading,
    fontSize: 12,
    color: COLORS.surface,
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
  photoPreviewWrap: {
    height: 150,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    backgroundColor: COLORS.tintGreen,
  },
  photoPreview: { width: '100%', height: '100%' },
  presetGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  presetThumbWrap: {
    width: '18.5%',
    height: 44,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  presetThumbActive: {
    borderColor: COLORS.primary,
  },
  presetThumb: { width: '100%', height: '100%' },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.text },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  submitError: {
    fontFamily: FONTS.subheading,
    fontSize: 12,
    color: COLORS.danger,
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
