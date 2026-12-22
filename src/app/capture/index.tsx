import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  Image as ImageIcon,
  MapPin,
  Square,
  Video,
  X,
} from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ToggleSwitch } from '@/components/ui/ToggleSwitch';
import { MOCK_ROUTES } from '@/mocks/data';
import { MOCK_IMAGES, MockImageKey } from '@/mocks/images';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { haversineKm, interpolatePointAlongLine, lineToLatLngs } from '@/types/geo';
import {
  MAX_MOMENT_PHOTOS,
  MAX_MOMENT_VIDEOS,
  MomentMediaItem,
} from '@/types/models';
import { canAddMediaItem, countMedia, createMediaId } from '@/utils/momentMedia';
import { generateMapThumbnail } from '@/utils/thumbnailGenerator';

const SIMULATED_CAMERA_POOL = [
  MOCK_IMAGES.passadicos,
  MOCK_IMAGES.costaNova,
  MOCK_IMAGES.farol,
  MOCK_IMAGES.salinas,
  MOCK_IMAGES.parque,
  MOCK_IMAGES.sunset,
];

export default function CaptureScreen() {
  const router = useRouter();
  const activeWalk = useAppStore((s) => s.activeWalk);
  const demoFlags = useAppStore((s) => s.demoFlags);
  const publishDraft = useAppStore((s) => s.publishDraft);
  const setPublishDraft = useAppStore((s) => s.setPublishDraft);
  const updatePublishDraft = useAppStore((s) => s.updatePublishDraft);
  const addDraftMedia = useAppStore((s) => s.addDraftMedia);
  const removeDraftMedia = useAppStore((s) => s.removeDraftMedia);
  const setDraftPrimaryMedia = useAppStore((s) => s.setDraftPrimaryMedia);
  const showToast = useAppStore((s) => s.showToast);

  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);

  const route = useMemo(
    () => (activeWalk ? MOCK_ROUTES.find((r) => r.id === activeWalk.routeId) ?? null : null),
    [activeWalk]
  );

  useEffect(() => {
    if (!isRecordingVideo) return;
    const timer = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [isRecordingVideo]);

  if (!activeWalk || !route) {
    return (
      <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
        <AppHeader variant="back" title="Capturar momento" />
        <View style={styles.emptyWrap}>
          <EmptyState
            title="Inicia um percurso primeiro"
            subtitle="Só é possível capturar e publicar momentos durante um passeio ativo."
          />
          <Button
            label="Explorar percursos"
            onPress={() => router.replace('/(tabs)/explorar')}
          />
        </View>
      </SafeAreaView>
    );
  }

  const coords = lineToLatLngs(route.geometry);
  const walkProgress =
    activeWalk.distanceTotalKm > 0
      ? Math.min(1, activeWalk.distanceDoneKm / activeWalk.distanceTotalKm)
      : 0;
  const fallbackCoord = interpolatePointAlongLine(coords, walkProgress) ?? {
    latitude: 40.6694,
    longitude: -8.6363,
  };
  const fallbackCover = MOCK_IMAGES[route.coverKey as MockImageKey] ?? MOCK_IMAGES.passadicos;
  const media = publishDraft?.media ?? [];
  const counts = countMedia(media);
  const saveToGallery = publishDraft?.saveToGallery ?? true;

  const ensureDraftExists = async () => {
    if (publishDraft && publishDraft.media.length > 0 && publishDraft.routeId === route.id) {
      return;
    }
    let coord = fallbackCoord;
    const locationName = demoFlags.simulateNoGps ? 'Localização não definida' : route.title;
    if (!demoFlags.simulateNoGps) {
      try {
        const perm = await Location.getForegroundPermissionsAsync();
        if (perm.granted) {
          const pos = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          const gpsCoord = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
          if (haversineKm(gpsCoord, fallbackCoord) <= 0.5) {
            coord = gpsCoord;
          }
        }
      } catch {
        // use simulated waypoint
      }
    }
    setPublishDraft({
      media: [],
      saveToGallery: true,
      title: '',
      description: '',
      category: undefined,
      visibility: 'public',
      locationName,
      coordinate: coord,
      routeId: route.id,
      routeName: route.title,
    });
  };

  const appendItems = async (items: MomentMediaItem[]) => {
    await ensureDraftExists();
    const res = addDraftMedia(items);
    if (res.addedCount > 0 && !res.skippedReason) {
      showToast(
        res.addedCount === 1
          ? 'Adicionado ao momento'
          : `${res.addedCount} fotografias adicionadas`
      );
    }
  };

  const handleTakePhoto = async () => {
    const check = canAddMediaItem(media, 'photo');
    if (!check.ok) {
      showToast(check.reason ?? 'Limite de fotografias atingido');
      return;
    }

    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (perm.granted) {
        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          quality: 0.7,
        });
        if (result.canceled) return;
        const asset = result.assets[0];
        if (asset?.uri) {
          const thumbnailUri = await generateMapThumbnail(asset.uri);
          await appendItems([
            {
              id: createMediaId('media-cam'),
              uri: asset.uri,
              thumbnailUri,
              type: 'photo',
              source: 'camera',
            },
          ]);
          return;
        }
      }
    } catch {
      // simulator / web camera unavailable -> simulated fallback
    }

    const demoPhoto = SIMULATED_CAMERA_POOL[counts.photos % SIMULATED_CAMERA_POOL.length];
    await appendItems([
      {
        id: `media-${Date.now()}`,
        uri: demoPhoto,
        type: 'photo',
        source: 'camera',
      },
    ]);
  };

  const handlePickFromGallery = async () => {
    const check = canAddMediaItem(media, 'photo');
    if (!check.ok) {
      showToast(check.reason ?? 'Limite de fotografias atingido');
      return;
    }

    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (perm.granted) {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsMultipleSelection: true,
          selectionLimit: counts.remainingPhotos,
          quality: 0.7,
        });
        if (result.canceled) return;
        if (result.assets.length > 0) {
          const picked: MomentMediaItem[] = await Promise.all(
            result.assets.map(async (asset) => ({
              id: createMediaId('media-gal'),
              uri: asset.uri,
              thumbnailUri: await generateMapThumbnail(asset.uri),
              type: 'photo',
              source: 'gallery',
            }))
          );
          await appendItems(picked);
          return;
        }
      }
    } catch {
      // fallback to demo image
    }

    const demoPhoto =
      SIMULATED_CAMERA_POOL[(counts.photos + 1) % SIMULATED_CAMERA_POOL.length];
    await appendItems([
      {
        id: `media-${Date.now()}`,
        uri: demoPhoto,
        type: 'photo',
        source: 'gallery',
      },
    ]);
  };

  const handleStartVideo = () => {
    const check = canAddMediaItem(media, 'video');
    if (!check.ok) {
      showToast(check.reason ?? 'Limite de vídeo atingido');
      return;
    }
    setRecordSeconds(0);
    setIsRecordingVideo(true);
  };

  const handleStopAndAddVideo = async () => {
    setIsRecordingVideo(false);
    await appendItems([
      {
        id: `media-vid-${Date.now()}`,
        uri: fallbackCover,
        type: 'video',
        source: 'camera',
      },
    ]);
  };

  const formattedTimer = `00:${String(recordSeconds).padStart(2, '0')}`;

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Capturar momento" />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {demoFlags.simulateNoGps ? (
          <View style={styles.gpsWarning}>
            <AlertTriangle size={16} color={COLORS.neutral} />
            <Text style={styles.gpsWarningText}>
              Localização automática indisponível — podes escolher o ponto manualmente no passo seguinte.
            </Text>
          </View>
        ) : null}

        <View style={styles.viewfinder}>
          <Image
            source={
              media[0]
                ? typeof media[0].uri === 'number'
                  ? media[0].uri
                  : { uri: media[0].uri }
                : fallbackCover
            }
            style={styles.previewImg}
            contentFit="cover"
          />
          <View style={styles.viewfinderTop}>
            <View style={styles.locPill}>
              <MapPin size={13} color={COLORS.surface} />
              <Text style={styles.locPillText} numberOfLines={1}>
                {demoFlags.simulateNoGps ? 'Sem GPS automático' : route.title}
              </Text>
            </View>
            {isRecordingVideo ? (
              <View style={styles.recPill}>
                <View style={styles.recDot} />
                <Text style={styles.recText}>REC · {formattedTimer}</Text>
              </View>
            ) : (
              <View style={styles.counterPill}>
                <Text style={styles.counterText}>
                  {counts.photos}/{MAX_MOMENT_PHOTOS} fotos · {counts.videos}/{MAX_MOMENT_VIDEOS} vídeo
                </Text>
              </View>
            )}
          </View>
        </View>

        {isRecordingVideo ? (
          <View style={styles.videoControls}>
            <Button
              label="Parar e juntar vídeo"
              size="lg"
              icon={<Square size={16} color={COLORS.surface} fill={COLORS.surface} />}
              onPress={handleStopAndAddVideo}
            />
            <Button
              label="Cancelar gravação"
              variant="outline"
              size="md"
              onPress={() => {
                setIsRecordingVideo(false);
                setRecordSeconds(0);
              }}
            />
          </View>
        ) : (
          <>
            <View style={styles.captureRow}>
              <Pressable onPress={handleTakePhoto} style={styles.captureAction}>
                <View
                  style={[
                    styles.photoRing,
                    counts.remainingPhotos === 0 && styles.disabledCircle,
                  ]}>
                  <View style={styles.photoCircle}>
                    <Camera size={24} color={COLORS.surface} />
                  </View>
                </View>
                <Text style={styles.captureLabel}>Tirar fotografia</Text>
              </Pressable>

              <Pressable onPress={handleStartVideo} style={styles.captureAction}>
                <View
                  style={[
                    styles.videoCircle,
                    counts.remainingVideos === 0 && styles.disabledCircle,
                  ]}>
                  <Video size={24} color={COLORS.primary} />
                </View>
                <Text style={styles.captureLabel}>
                  {counts.remainingVideos === 0 ? 'Vídeo adicionado' : 'Gravar vídeo (1 máx.)'}
                </Text>
              </Pressable>
            </View>

            <Button
              label={`Adicionar da galeria (${counts.remainingPhotos} restantes)`}
              variant="subtle"
              size="md"
              disabled={counts.remainingPhotos === 0}
              icon={<ImageIcon size={17} color={COLORS.primary} />}
              onPress={handlePickFromGallery}
            />
          </>
        )}

        {media.length > 0 ? (
          <View style={styles.selectedBox}>
            <View style={styles.selectedHeader}>
              <Text style={styles.selectedTitle}>
                Selecionados ({counts.photos}/{MAX_MOMENT_PHOTOS} fotos · {counts.videos}/
                {MAX_MOMENT_VIDEOS} vídeo)
              </Text>
              <Text style={styles.selectedHint}>Toca para definir capa</Text>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.thumbStrip}>
              {media.map((item, idx) => (
                <Pressable
                  key={item.id}
                  onPress={() => setDraftPrimaryMedia(item.id)}
                  style={styles.thumbCard}>
                  <Image
                    source={typeof item.uri === 'number' ? item.uri : { uri: item.uri }}
                    style={styles.thumbImg}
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
                    </View>
                  ) : null}
                  <Pressable
                    onPress={() => removeDraftMedia(item.id)}
                    style={styles.removeBtn}
                    accessibilityLabel="Remover item">
                    <X size={12} color={COLORS.surface} />
                  </Pressable>
                </Pressable>
              ))}
            </ScrollView>

            <Button
              label={`Continuar para detalhes (${media.length})`}
              size="lg"
              icon={<ArrowRight size={18} color={COLORS.surface} />}
              onPress={() => router.push('/capture/details')}
            />
          </View>
        ) : null}

        <View style={styles.settingsCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <MapPin size={18} color={COLORS.primary} />
            </View>
            <View style={styles.settingTexts}>
              <Text style={styles.settingTitle}>Localização da captura</Text>
              <Text style={styles.settingDesc}>
                Podes tirar várias fotos ou juntar da galeria (até 10 fotos e 1 vídeo) sem substituir as anteriores.
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <ImageIcon size={18} color={COLORS.primary} />
            </View>
            <View style={styles.settingTexts}>
              <Text style={styles.settingTitle}>Guardar na galeria</Text>
              <Text style={styles.settingDesc}>Guarda uma cópia no dispositivo.</Text>
            </View>
            <ToggleSwitch
              value={saveToGallery}
              onValueChange={async (val) => {
                await ensureDraftExists();
                updatePublishDraft({ saveToGallery: val });
              }}
              accessibilityLabel="Guardar na galeria"
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  emptyWrap: { flex: 1, padding: SPACING.md, justifyContent: 'center', gap: SPACING.md },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  gpsWarning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFF5E0',
    borderWidth: 1,
    borderColor: COLORS.accent,
    borderRadius: RADIUS.md,
    padding: 12,
  },
  gpsWarningText: {
    flex: 1,
    fontFamily: FONTS.subheading,
    fontSize: 12,
    color: COLORS.neutral,
    lineHeight: 17,
  },
  viewfinder: {
    height: 260,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    backgroundColor: COLORS.tintGreen,
    position: 'relative',
  },
  previewImg: { width: '100%', height: '100%' },
  viewfinderTop: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  locPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(13, 89, 49, 0.88)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    maxWidth: '55%',
  },
  locPillText: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.surface },
  counterPill: {
    backgroundColor: 'rgba(45, 50, 54, 0.82)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  counterText: { fontFamily: FONTS.subheading, fontSize: 11, color: COLORS.surface },
  recPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(145, 41, 36, 0.92)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  recDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.surface },
  recText: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.surface },
  captureRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: SPACING.xs,
  },
  captureAction: { alignItems: 'center', gap: 8 },
  photoRing: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.lightGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  videoCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: COLORS.surface,
    borderWidth: 2,
    borderColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledCircle: { opacity: 0.45 },
  captureLabel: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.text },
  videoControls: { gap: 10 },
  selectedBox: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    gap: 10,
  },
  selectedHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  selectedTitle: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.primary },
  selectedHint: { fontFamily: FONTS.regular, fontSize: 11, color: COLORS.textMuted },
  thumbStrip: { gap: 8 },
  thumbCard: {
    width: 74,
    height: 74,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: COLORS.tintGreen,
  },
  thumbImg: { width: '100%', height: '100%' },
  coverBadge: {
    position: 'absolute',
    left: 4,
    bottom: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  coverBadgeText: { fontFamily: FONTS.heading, fontSize: 10, color: COLORS.surface },
  videoBadge: {
    position: 'absolute',
    left: 4,
    top: 4,
    backgroundColor: 'rgba(13, 89, 49, 0.85)',
    padding: 4,
    borderRadius: RADIUS.sm,
  },
  removeBtn: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(45, 50, 54, 0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 12,
  },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingIcon: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingTexts: { flex: 1, gap: 2 },
  settingTitle: { fontFamily: FONTS.heading, fontSize: 14, color: COLORS.primary },
  settingDesc: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted, lineHeight: 17 },
  divider: { height: 1, backgroundColor: COLORS.borderSubtle },
});
