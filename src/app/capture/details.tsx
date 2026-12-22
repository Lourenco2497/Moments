import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Camera, Eye, EyeOff, Image as ImageIcon, MapPin, Video, X } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { countNearbyMoments } from '@/components/map/momentClustering';
import { MomentsMap } from '@/components/map/MomentsMap';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { ModalDialog } from '@/components/ui/ModalDialog';
import { TextInputField } from '@/components/ui/TextInputField';
import { ToggleSwitch } from '@/components/ui/ToggleSwitch';
import { MOCK_ROUTES } from '@/mocks/data';
import { MOCK_IMAGES } from '@/mocks/images';
import { NetworkError } from '@/services/apiClient';
import { momentsService } from '@/services/momentsService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { fromLatLng, interpolatePointAlongLine, lineToLatLngs, toLatLng } from '@/types/geo';
import { MAX_MOMENT_PHOTOS, MAX_MOMENT_VIDEOS, MomentMediaItem } from '@/types/models';
import { countMedia, createMediaId, isTinyDataUri } from '@/utils/momentMedia';
import { generateMapThumbnail } from '@/utils/thumbnailGenerator';

const DEFAULT_CATEGORIES = ['Natureza', 'Paisagem', 'Observação de fauna', 'Pôr do sol', 'Nenhuma'];

const GALLERY_SAMPLES = [
  { label: 'Passadiços', img: MOCK_IMAGES.passadicos },
  { label: 'Flamingos', img: MOCK_IMAGES.flamingos },
  { label: 'Costa Nova', img: MOCK_IMAGES.costaNova },
  { label: 'Salinas', img: MOCK_IMAGES.salinas },
  { label: 'Farol da Barra', img: MOCK_IMAGES.farol },
  { label: 'Dunas', img: MOCK_IMAGES.dunas },
];

export default function CaptureDetailsScreen() {
  const router = useRouter();
  const activeWalk = useAppStore((s) => s.activeWalk);
  const moments = useAppStore((s) => s.moments);
  const currentUser = useAppStore((s) => s.currentUser);
  const demoFlags = useAppStore((s) => s.demoFlags);
  const publishDraft = useAppStore((s) => s.publishDraft);
  const updatePublishDraft = useAppStore((s) => s.updatePublishDraft);
  const addDraftMedia = useAppStore((s) => s.addDraftMedia);
  const removeDraftMedia = useAppStore((s) => s.removeDraftMedia);
  const setDraftPrimaryMedia = useAppStore((s) => s.setDraftPrimaryMedia);
  const clearPublishDraft = useAppStore((s) => s.clearPublishDraft);
  const addMoment = useAppStore((s) => s.addMoment);
  const showToast = useAppStore((s) => s.showToast);

  const [customCategories, setCustomCategories] = useState<string[]>([]);
  const [galleryModalVisible, setGalleryModalVisible] = useState(false);
  const [categoryModalVisible, setCategoryModalVisible] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [locationModalVisible, setLocationModalVisible] = useState(false);
  const [networkErrorVisible, setNetworkErrorVisible] = useState(false);
  const [titleError, setTitleError] = useState('');
  const [mediaError, setMediaError] = useState('');
  const [locationError, setLocationError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const activeRoute = useMemo(
    () => (activeWalk ? MOCK_ROUTES.find((r) => r.id === activeWalk.routeId) ?? null : null),
    [activeWalk]
  );

  const currentWalkCoord = useMemo(() => {
    if (!activeRoute || !activeWalk) return undefined;
    const coords = lineToLatLngs(activeRoute.geometry);
    const progress =
      activeWalk.distanceTotalKm > 0
        ? Math.min(1, activeWalk.distanceDoneKm / activeWalk.distanceTotalKm)
        : 0;
    return interpolatePointAlongLine(coords, progress);
  }, [activeRoute, activeWalk]);

  const nearbyCount = useMemo(() => {
    if (!publishDraft) return 0;
    const routePublicMoments = moments
      .filter(
        (m) =>
          m.visibility !== 'private' &&
          (!publishDraft.routeId || m.routeId === publishDraft.routeId)
      )
      .map((m) => ({ coord: toLatLng(m.geometry) }));
    return countNearbyMoments(publishDraft.coordinate, routePublicMoments);
  }, [moments, publishDraft]);

  if (!publishDraft) {
    return (
      <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
        <AppHeader variant="back" title="Detalhes do momento" />
        <View style={styles.emptyWrap}>
          <EmptyState
            title="Sem captura selecionada"
            subtitle="Volta ao ecrã anterior para tirar fotografias ou escolher da galeria."
          />
          <Button label="Voltar à captura" onPress={() => router.replace('/capture')} />
        </View>
      </SafeAreaView>
    );
  }

  const counts = countMedia(publishDraft.media);
  const categories = [...DEFAULT_CATEGORIES.slice(0, -1), ...customCategories, 'Nenhuma'];
  const isLocationUnset = publishDraft.locationName === 'Localização não definida';
  const isPublic = publishDraft.visibility === 'public';

  const handleDeviceGallery = async () => {
    if (counts.remainingPhotos <= 0) {
      showToast(`Limite máximo de ${MAX_MOMENT_PHOTOS} fotografias atingido.`);
      return;
    }
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (perm.granted) {
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsMultipleSelection: true,
          selectionLimit: counts.remainingPhotos,
          quality: 0.7,
        });
        if (!res.canceled && res.assets.length > 0) {
          const picked: MomentMediaItem[] = await Promise.all(
            res.assets.map(async (asset) => ({
              id: createMediaId('media-gal'),
              uri: asset.uri,
              thumbnailUri: await generateMapThumbnail(asset.uri),
              type: 'photo',
              source: 'gallery',
            }))
          );
          setMediaError('');
          addDraftMedia(picked);
          setGalleryModalVisible(false);
          return;
        }
        if (res.canceled) return;
      }
    } catch {
      // ignore on simulator
    }
    showToast('Seleciona uma ou mais fotografias de demonstração abaixo');
  };

  const handleAddSamplePhoto = (img: number, label: string) => {
    setMediaError('');
    const res = addDraftMedia([
      {
        id: createMediaId('media-sample'),
        uri: img,
        type: 'photo',
        source: 'gallery',
      },
    ]);
    if (res.addedCount > 0) {
      showToast(`«${label}» adicionada ao momento`);
    }
  };

  const handleCreateCategory = () => {
    const clean = newCategoryName.trim();
    if (!clean) return;
    if (!customCategories.includes(clean)) {
      setCustomCategories((prev) => [...prev, clean]);
    }
    updatePublishDraft({ category: clean });
    setNewCategoryName('');
    setCategoryModalVisible(false);
  };

  const handlePublish = async () => {
    if (publishDraft.media.length === 0) {
      setMediaError('Adiciona pelo menos 1 fotografia ou vídeo antes de publicar.');
      return;
    }
    if (!publishDraft.title.trim()) {
      setTitleError('Dá um título curto ao teu momento.');
      return;
    }
    if (isLocationUnset) {
      setLocationError('Escolhe um ponto no mapa antes de publicar.');
      return;
    }

    setMediaError('');
    setTitleError('');
    setLocationError('');
    setSubmitting(true);

    const coverItem =
      publishDraft.media.find((m) => m.type === 'photo') ?? publishDraft.media[0];
    const hasOnlyVideo = publishDraft.media.every((m) => m.type === 'video');
    let coverThumbnail = coverItem.thumbnailUri;
    if (typeof coverItem.uri === 'string' && !isTinyDataUri(coverThumbnail)) {
      coverThumbnail = (await generateMapThumbnail(coverItem.uri)) ?? coverThumbnail;
    }

    try {
      const created = await momentsService.createMoment(
        {
          title: publishDraft.title.trim(),
          description:
            publishDraft.description.trim() ||
            'Partilhado durante um passeio pela região de Aveiro.',
          imageUri: coverItem.uri,
          thumbnailUri: coverThumbnail,
          mediaType: hasOnlyVideo ? 'video' : 'photo',
          media: publishDraft.media,
          authorId: currentUser?.id ?? 'user-joao',
          authorName: currentUser?.name ?? 'João Martins',
          authorHandle: currentUser?.handle ?? '@joaomartins',
          routeId: publishDraft.routeId,
          routeName: publishDraft.routeName,
          locationName: publishDraft.locationName,
          geometry: fromLatLng(publishDraft.coordinate),
          category: publishDraft.category === 'Nenhuma' ? undefined : publishDraft.category,
          visibility: publishDraft.visibility,
          source: 'walk',
        },
        demoFlags
      );

      addMoment(created);
      clearPublishDraft();
      if (process.env.EXPO_OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      router.replace({ pathname: '/capture/feedback', params: { momentId: created.id } });
    } catch (err) {
      if (err instanceof NetworkError) {
        setNetworkErrorVisible(true);
      } else {
        showToast('Ocorreu um erro ao publicar.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Detalhes do momento" />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* Multi-Media Strip (Max 10 photos + 1 video, never replace) */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Fotografias e vídeo</Text>
          <Text style={styles.sectionMeta}>
            {counts.photos}/{MAX_MOMENT_PHOTOS} fotos · {counts.videos}/{MAX_MOMENT_VIDEOS} vídeo
          </Text>
        </View>

        {publishDraft.media.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.mediaStrip}>
            {publishDraft.media.map((item, idx) => (
              <Pressable
                key={item.id}
                onPress={() => setDraftPrimaryMedia(item.id)}
                style={styles.mediaCard}>
                <Image
                  source={typeof item.uri === 'number' ? item.uri : { uri: item.uri }}
                  style={styles.mediaThumb}
                  contentFit="cover"
                />
                {idx === 0 ? (
                  <View style={styles.coverBadge}>
                    <Text style={styles.coverBadgeText}>Capa</Text>
                  </View>
                ) : null}
                {item.type === 'video' ? (
                  <View style={styles.videoBadge}>
                    <Video size={11} color={COLORS.surface} />
                    <Text style={styles.videoBadgeText}>Vídeo</Text>
                  </View>
                ) : null}
                <Pressable
                  onPress={() => removeDraftMedia(item.id)}
                  style={styles.removeBtn}
                  accessibilityLabel="Remover media">
                  <X size={13} color={COLORS.surface} />
                </Pressable>
              </Pressable>
            ))}
          </ScrollView>
        ) : (
          <View style={styles.emptyMediaBox}>
            <Text style={styles.emptyMediaText}>
              Nenhuma fotografia ou vídeo selecionado. Usa Câmara ou Galeria abaixo.
            </Text>
          </View>
        )}
        {mediaError ? <Text style={styles.errorText}>{mediaError}</Text> : null}

        <View style={styles.addMediaRow}>
          <Button
            label="+ Câmara"
            variant="outline"
            size="sm"
            icon={<Camera size={15} color={COLORS.primary} />}
            onPress={() => router.push('/capture')}
            style={{ flex: 1 }}
          />
          <Button
            label="+ Galeria"
            variant="subtle"
            size="sm"
            disabled={counts.remainingPhotos === 0}
            icon={<ImageIcon size={15} color={COLORS.primary} />}
            onPress={() => setGalleryModalVisible(true)}
            style={{ flex: 1 }}
          />
        </View>

        <TextInputField
          label="Título"
          placeholder="Uma pausa junto à ria"
          value={publishDraft.title}
          onChangeText={(text) => {
            setTitleError('');
            updatePublishDraft({ title: text });
          }}
          error={titleError}
        />

        <TextInputField
          label="Descrição"
          placeholder="Parei nos passadiços para apreciar a vista sobre a ria."
          value={publishDraft.description}
          onChangeText={(text) => updatePublishDraft({ description: text })}
          multiline
        />

        {/* Category */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>
            Categoria <Text style={styles.optionalTag}>Opcional</Text>
          </Text>
          <Text style={styles.sectionMeta}>
            {publishDraft.category ?? 'Sem categoria'}
          </Text>
        </View>

        <View style={styles.chipsWrap}>
          {categories.map((cat) => {
            const active =
              (cat === 'Nenhuma' && !publishDraft.category) || publishDraft.category === cat;
            return (
              <Chip
                key={cat}
                label={cat}
                active={active}
                onPress={() =>
                  updatePublishDraft({ category: cat === 'Nenhuma' ? undefined : cat })
                }
              />
            );
          })}
        </View>

        <View style={styles.createCatRow}>
          <Button
            label="+ Criar categoria"
            size="sm"
            onPress={() => setCategoryModalVisible(true)}
          />
          <Text style={styles.createCatHint}>Só para esta publicação.</Text>
        </View>

        {/* Location */}
        <Text style={styles.sectionTitle}>Localização</Text>
        <View style={[styles.cardBox, locationError ? styles.errorBorder : null]}>
          <View style={styles.locationRow}>
            <View style={styles.locIcon}>
              <MapPin size={18} color={COLORS.primary} />
            </View>
            <View style={styles.locTexts}>
              <Text style={styles.locName}>{publishDraft.locationName}</Text>
              <Text style={styles.locMeta}>
                {isLocationUnset
                  ? 'Toca em Alterar para escolher no mapa'
                  : nearbyCount > 0
                    ? `Junto a ${nearbyCount} ${nearbyCount === 1 ? 'momento' : 'momentos'} neste local · ficam agrupados no mapa`
                    : 'Associada ao percurso'}
              </Text>
            </View>
            <Button
              label="Alterar"
              size="sm"
              onPress={() => setLocationModalVisible(true)}
            />
          </View>
        </View>
        {locationError ? <Text style={styles.errorText}>{locationError}</Text> : null}

        {/* Discreet Privacy Toggle */}
        <View style={styles.cardBox}>
          <View style={styles.locationRow}>
            <View style={styles.locIcon}>
              {isPublic ? (
                <Eye size={18} color={COLORS.primary} />
              ) : (
                <EyeOff size={18} color={COLORS.neutral} />
              )}
            </View>
            <View style={styles.locTexts}>
              <Text style={styles.locName}>
                {isPublic ? 'Visibilidade: Público' : 'Visibilidade: Só para mim'}
              </Text>
              <Text style={styles.locMeta}>
                {isPublic
                  ? 'Visível no mapa e no percurso da comunidade.'
                  : 'Guardado apenas no teu perfil pessoal.'}
              </Text>
            </View>
            <ToggleSwitch
              value={isPublic}
              onValueChange={(next) =>
                updatePublishDraft({ visibility: next ? 'public' : 'private' })
              }
              accessibilityLabel="Visibilidade pública do momento"
            />
          </View>
        </View>

        <Button
          label={submitting ? 'A publicar...' : 'Publicar momento'}
          size="lg"
          disabled={submitting}
          onPress={handlePublish}
        />
      </ScrollView>

      {/* Gallery Modal (adds without replacing, live count) */}
      <ModalDialog
        visible={galleryModalVisible}
        title={`Adicionar da galeria (${counts.photos}/${MAX_MOMENT_PHOTOS})`}
        onClose={() => setGalleryModalVisible(false)}>
        <Text style={styles.modalHint}>
          Toca numa ou mais fotografias para adicionar ao momento sem substituir as anteriores:
        </Text>
        <View style={styles.samplesGrid}>
          {GALLERY_SAMPLES.map((sample) => (
            <Pressable
              key={sample.label}
              disabled={counts.remainingPhotos === 0}
              onPress={() => handleAddSamplePhoto(sample.img, sample.label)}
              style={[
                styles.sampleCard,
                counts.remainingPhotos === 0 && styles.sampleDisabled,
              ]}>
              <Image source={sample.img} style={styles.sampleImg} contentFit="cover" />
              <Text style={styles.sampleLabel}>+ {sample.label}</Text>
            </Pressable>
          ))}
        </View>
        <Button
          label="Abrir galeria do telemóvel"
          variant="outline"
          disabled={counts.remainingPhotos === 0}
          onPress={handleDeviceGallery}
        />
        <Button label="Concluir" onPress={() => setGalleryModalVisible(false)} />
      </ModalDialog>

      {/* Create Category Modal */}
      <ModalDialog
        visible={categoryModalVisible}
        title="Criar categoria"
        onClose={() => setCategoryModalVisible(false)}>
        <Text style={styles.modalHint}>
          Esta categoria fica disponível apenas nesta publicação.
        </Text>
        <TextInputField
          label="Nome da categoria"
          placeholder="Ex.: Observação de aves"
          value={newCategoryName}
          onChangeText={setNewCategoryName}
        />
        <Button
          label="Usar nesta publicação"
          disabled={!newCategoryName.trim()}
          onPress={handleCreateCategory}
        />
        <Button
          label="Cancelar"
          variant="outline"
          onPress={() => setCategoryModalVisible(false)}
        />
      </ModalDialog>

      {/* Alterar Localização Modal */}
      <ModalDialog
        visible={locationModalVisible}
        title="Alterar localização"
        onClose={() => setLocationModalVisible(false)}>
        <Text style={styles.modalHint}>
          Toca no mapa ou escolhe um ponto de referência abaixo:
        </Text>
        <View style={styles.miniMapBox}>
          <MomentsMap
            height={160}
            routes={
              activeRoute
                ? [
                    {
                      id: activeRoute.id,
                      title: activeRoute.title,
                      coords: lineToLatLngs(activeRoute.geometry),
                    },
                  ]
                : []
            }
            pickedCoord={publishDraft.coordinate}
            focusCoord={publishDraft.coordinate}
            pickMode
            showPois={false}
            interactiveControls={false}
            onPickCoord={(coord) => {
              setLocationError('');
              updatePublishDraft({
                coordinate: coord,
                locationName: 'Ponto escolhido no mapa',
              });
              setLocationModalVisible(false);
            }}
          />
        </View>
        <Button
          label="Usar Cais do Senhorio"
          onPress={() => {
            setLocationError('');
            updatePublishDraft({
              locationName: 'Cais do Senhorio',
              coordinate: { latitude: 40.6694, longitude: -8.6363 },
            });
            setLocationModalVisible(false);
          }}
        />
        <Button
          label="Usar Marinha da Troncalhada"
          variant="outline"
          onPress={() => {
            setLocationError('');
            updatePublishDraft({
              locationName: 'Marinha da Troncalhada',
              coordinate: { latitude: 40.6458, longitude: -8.6594 },
            });
            setLocationModalVisible(false);
          }}
        />
        {!demoFlags.simulateNoGps ? (
          <Button
            label="Usar localização atual"
            variant="subtle"
            onPress={() => {
              setLocationError('');
              updatePublishDraft({
                locationName: activeRoute?.title ?? 'Passadiços da Ria de Aveiro',
                ...(currentWalkCoord ? { coordinate: currentWalkCoord } : {}),
              });
              setLocationModalVisible(false);
            }}
          />
        ) : null}
      </ModalDialog>

      {/* Network Failure Recovery Modal */}
      <ModalDialog
        visible={networkErrorVisible}
        title="Não foi possível publicar"
        onClose={() => setNetworkErrorVisible(false)}>
        <Text style={styles.modalHint}>
          O teu momento ficou guardado neste formulário. Verifica a ligação e tenta novamente.
        </Text>
        <Button
          label="Tentar novamente"
          onPress={() => {
            setNetworkErrorVisible(false);
            handlePublish();
          }}
        />
        <Button
          label="Voltar aos detalhes"
          variant="outline"
          onPress={() => setNetworkErrorVisible(false)}
        />
      </ModalDialog>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  emptyWrap: { flex: 1, padding: SPACING.md, justifyContent: 'center', gap: SPACING.md },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: { fontFamily: FONTS.heading, fontSize: 15, color: COLORS.primary },
  optionalTag: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
  sectionMeta: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.textMuted },
  mediaStrip: { gap: 10 },
  mediaCard: {
    width: 104,
    height: 104,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: COLORS.tintGreen,
  },
  mediaThumb: { width: '100%', height: '100%' },
  coverBadge: {
    position: 'absolute',
    left: 6,
    bottom: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  coverBadgeText: { fontFamily: FONTS.heading, fontSize: 10, color: COLORS.surface },
  videoBadge: {
    position: 'absolute',
    left: 6,
    top: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: 'rgba(13, 89, 49, 0.88)',
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
  },
  videoBadgeText: { fontFamily: FONTS.heading, fontSize: 10, color: COLORS.surface },
  removeBtn: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(45, 50, 54, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyMediaBox: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
  },
  emptyMediaText: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.textMuted },
  addMediaRow: { flexDirection: 'row', gap: 10 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  createCatRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  createCatHint: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
  cardBox: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  errorBorder: { borderColor: COLORS.danger },
  errorText: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.danger },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  locIcon: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locTexts: { flex: 1 },
  locName: { fontFamily: FONTS.heading, fontSize: 14, color: COLORS.primary },
  locMeta: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
  modalHint: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.textMuted, lineHeight: 19 },
  samplesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  sampleCard: {
    width: '48%',
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    backgroundColor: COLORS.background,
  },
  sampleDisabled: { opacity: 0.45 },
  sampleImg: { width: '100%', height: 68 },
  sampleLabel: {
    fontFamily: FONTS.subheading,
    fontSize: 12,
    color: COLORS.primary,
    padding: 5,
    textAlign: 'center',
  },
  miniMapBox: {
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
});
