import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { Eye, EyeOff, Image as ImageIcon, MapPin, Video } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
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
import { fromLatLng, lineToLatLngs } from '@/types/geo';

const DEFAULT_CATEGORIES = ['Natureza', 'Paisagem', 'Observação de fauna', 'Pôr do sol', 'Nenhuma'];

const GALLERY_SAMPLES = [
  { label: 'Passadiços', img: MOCK_IMAGES.passadicos },
  { label: 'Flamingos', img: MOCK_IMAGES.flamingos },
  { label: 'Costa Nova', img: MOCK_IMAGES.costaNova },
  { label: 'Salinas', img: MOCK_IMAGES.salinas },
];

export default function CaptureDetailsScreen() {
  const router = useRouter();
  const activeWalk = useAppStore((s) => s.activeWalk);
  const currentUser = useAppStore((s) => s.currentUser);
  const demoFlags = useAppStore((s) => s.demoFlags);
  const publishDraft = useAppStore((s) => s.publishDraft);
  const updatePublishDraft = useAppStore((s) => s.updatePublishDraft);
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
  const [locationError, setLocationError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const activeRoute = useMemo(
    () => (activeWalk ? MOCK_ROUTES.find((r) => r.id === activeWalk.routeId) ?? null : null),
    [activeWalk]
  );

  if (!publishDraft) {
    return (
      <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
        <AppHeader variant="back" title="Detalhes do momento" />
        <View style={styles.emptyWrap}>
          <EmptyState
            title="Sem captura selecionada"
            subtitle="Volta ao ecrã anterior para tirar uma fotografia ou gravar um vídeo."
          />
          <Button label="Voltar à captura" onPress={() => router.replace('/capture')} />
        </View>
      </SafeAreaView>
    );
  }

  const categories = [...DEFAULT_CATEGORIES.slice(0, -1), ...customCategories, 'Nenhuma'];
  const isLocationUnset = publishDraft.locationName === 'Localização não definida';
  const isPublic = publishDraft.visibility === 'public';

  const handleDeviceGallery = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (perm.granted) {
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.8,
        });
        if (!res.canceled && res.assets[0]?.uri) {
          updatePublishDraft({ imageUri: res.assets[0].uri, mediaType: 'photo' });
          setGalleryModalVisible(false);
          return;
        }
      }
    } catch {
      // ignore on simulator
    }
    showToast('Usa uma das fotografias de demonstração abaixo');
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
    if (!publishDraft.title.trim()) {
      setTitleError('Dá um título curto ao teu momento.');
      return;
    }
    if (isLocationUnset) {
      setLocationError('Escolhe um ponto no mapa antes de publicar.');
      return;
    }

    setTitleError('');
    setLocationError('');
    setSubmitting(true);

    try {
      const created = await momentsService.createMoment(
        {
          title: publishDraft.title.trim(),
          description:
            publishDraft.description.trim() ||
            'Partilhado durante um passeio pela região de Aveiro.',
          imageUri: publishDraft.imageUri,
          mediaType: publishDraft.mediaType,
          authorId: currentUser?.id ?? 'user-joao',
          authorName: currentUser?.name ?? 'João Martins',
          authorHandle: currentUser?.handle ?? '@joaomartins',
          routeId: publishDraft.routeId,
          routeName: publishDraft.routeName,
          locationName: publishDraft.locationName,
          geometry: fromLatLng(publishDraft.coordinate),
          category: publishDraft.category === 'Nenhuma' ? undefined : publishDraft.category,
          visibility: publishDraft.visibility,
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
        {/* Media Row (Figma 332:484) */}
        <View style={styles.sectionHeaderRow}>
          <Text style={styles.sectionTitle}>Fotografias e vídeo</Text>
          <Text style={styles.sectionMeta}>1 selecionada</Text>
        </View>

        <View style={styles.mediaRow}>
          <View style={styles.mediaTile}>
            <Image
              source={
                typeof publishDraft.imageUri === 'number'
                  ? publishDraft.imageUri
                  : { uri: publishDraft.imageUri }
              }
              style={styles.mediaThumb}
              contentFit="cover"
            />
            <View style={styles.mediaLabelRow}>
              {publishDraft.mediaType === 'video' ? (
                <Video size={13} color={COLORS.primary} />
              ) : null}
              <Text style={styles.mediaLabel} numberOfLines={1}>
                {publishDraft.mediaType === 'video'
                  ? 'Vídeo simulado'
                  : 'Fotografia da captura'}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={() => setGalleryModalVisible(true)}
            style={styles.galleryTile}>
            <ImageIcon size={22} color={COLORS.primary} />
            <Text style={styles.galleryTileText}>Adicionar da galeria</Text>
          </Pressable>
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
                  ? 'Visível no feed e no mapa da comunidade.'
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

      {/* Gallery Modal (Figma 341:31) */}
      <ModalDialog
        visible={galleryModalVisible}
        title="Adicionar da galeria"
        onClose={() => setGalleryModalVisible(false)}>
        <Text style={styles.modalHint}>
          Escolhe uma fotografia do dispositivo ou uma imagem de exemplo da Ria de Aveiro:
        </Text>
        <View style={styles.samplesGrid}>
          {GALLERY_SAMPLES.map((sample) => (
            <Pressable
              key={sample.label}
              onPress={() => {
                updatePublishDraft({ imageUri: sample.img, mediaType: 'photo' });
                setGalleryModalVisible(false);
              }}
              style={styles.sampleCard}>
              <Image source={sample.img} style={styles.sampleImg} contentFit="cover" />
              <Text style={styles.sampleLabel}>{sample.label}</Text>
            </Pressable>
          ))}
        </View>
        <Button
          label="Abrir galeria do telemóvel"
          variant="outline"
          onPress={handleDeviceGallery}
        />
      </ModalDialog>

      {/* Create Category Modal (Figma 341:43) */}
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

      {/* Alterar Localização Modal (Figma 341:55) */}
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
              });
              setLocationModalVisible(false);
            }}
          />
        ) : null}
      </ModalDialog>

      {/* Network Failure Recovery Modal (Figma 695:126) */}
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
  sectionMeta: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.textMuted },
  mediaRow: { flexDirection: 'row', gap: 10 },
  mediaTile: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  mediaThumb: { width: '100%', height: 92, backgroundColor: COLORS.tintGreen },
  mediaLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    padding: 8,
  },
  mediaLabel: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.primary },
  galleryTile: {
    flex: 1,
    backgroundColor: COLORS.tintSoft,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 12,
  },
  galleryTileText: {
    fontFamily: FONTS.heading,
    fontSize: 13,
    color: COLORS.primary,
    textAlign: 'center',
  },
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
  sampleImg: { width: '100%', height: 74 },
  sampleLabel: {
    fontFamily: FONTS.subheading,
    fontSize: 12,
    color: COLORS.primary,
    padding: 6,
    textAlign: 'center',
  },
  miniMapBox: {
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
});
