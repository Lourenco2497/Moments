import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import { AlertTriangle, Camera, Image as ImageIcon, MapPin, Square, Video } from 'lucide-react-native';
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
import { lineToLatLngs } from '@/types/geo';

export default function CaptureScreen() {
  const router = useRouter();
  const activeWalk = useAppStore((s) => s.activeWalk);
  const demoFlags = useAppStore((s) => s.demoFlags);
  const setPublishDraft = useAppStore((s) => s.setPublishDraft);
  const showToast = useAppStore((s) => s.showToast);

  const [saveToGallery, setSaveToGallery] = useState(true);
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
  const fallbackCoord = coords[Math.min(activeWalk.trackIndex, Math.max(0, coords.length - 1))] ?? {
    latitude: 40.6694,
    longitude: -8.6363,
  };
  const fallbackCover = MOCK_IMAGES[route.coverKey as MockImageKey] ?? MOCK_IMAGES.passadicos;

  const proceedToDetails = async (imageUri: string | number, mediaType: 'photo' | 'video') => {
    let coord = fallbackCoord;
    let locationName = demoFlags.simulateNoGps ? 'Localização não definida' : route.title;

    if (!demoFlags.simulateNoGps) {
      try {
        const perm = await Location.getForegroundPermissionsAsync();
        if (perm.granted) {
          const pos = await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          });
          coord = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
          };
        }
      } catch {
        // fallback silently to simulated route waypoint
      }
    }

    setPublishDraft({
      imageUri,
      mediaType,
      saveToGallery,
      title: '',
      description: '',
      category: undefined,
      visibility: 'public',
      locationName,
      coordinate: coord,
      routeId: route.id,
      routeName: route.title,
    });
    router.push('/capture/details');
  };

  const handleTakePhoto = async () => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (perm.granted) {
        const result = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          quality: 0.8,
        });
        if (!result.canceled && result.assets[0]?.uri) {
          await proceedToDetails(result.assets[0].uri, 'photo');
          return;
        }
        if (result.canceled) return;
      }
    } catch {
      // simulator / web camera unavailable -> simulated fallback
    }
    showToast('Fotografia de demonstração capturada');
    await proceedToDetails(fallbackCover, 'photo');
  };

  const handlePickFromGallery = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (perm.granted) {
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.8,
        });
        if (!result.canceled && result.assets[0]?.uri) {
          await proceedToDetails(result.assets[0].uri, 'photo');
          return;
        }
        if (result.canceled) return;
      }
    } catch {
      // fallback to demo image
    }
    showToast('Fotografia de demonstração selecionada');
    await proceedToDetails(MOCK_IMAGES.flamingos, 'photo');
  };

  const handleStartVideo = () => {
    setRecordSeconds(0);
    setIsRecordingVideo(true);
  };

  const handleStopAndReviewVideo = async () => {
    setIsRecordingVideo(false);
    showToast('Vídeo simulado pronto a rever');
    await proceedToDetails(fallbackCover, 'video');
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
          <Image source={fallbackCover} style={styles.previewImg} contentFit="cover" />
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
            ) : null}
          </View>
        </View>

        {isRecordingVideo ? (
          <View style={styles.videoControls}>
            <Button
              label="Parar e rever"
              size="lg"
              icon={<Square size={16} color={COLORS.surface} fill={COLORS.surface} />}
              onPress={handleStopAndReviewVideo}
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
          <View style={styles.captureRow}>
            <Pressable onPress={handleTakePhoto} style={styles.captureAction}>
              <View style={styles.photoRing}>
                <View style={styles.photoCircle}>
                  <Camera size={24} color={COLORS.surface} />
                </View>
              </View>
              <Text style={styles.captureLabel}>Tirar fotografia</Text>
            </Pressable>

            <Pressable onPress={handleStartVideo} style={styles.captureAction}>
              <View style={styles.videoCircle}>
                <Video size={24} color={COLORS.primary} />
              </View>
              <Text style={styles.captureLabel}>Gravar vídeo</Text>
            </Pressable>
          </View>
        )}

        {!isRecordingVideo ? (
          <Button
            label="Escolher da galeria"
            variant="subtle"
            size="md"
            icon={<ImageIcon size={17} color={COLORS.primary} />}
            onPress={handlePickFromGallery}
          />
        ) : null}

        <View style={styles.settingsCard}>
          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <MapPin size={18} color={COLORS.primary} />
            </View>
            <View style={styles.settingTexts}>
              <Text style={styles.settingTitle}>Localização da captura</Text>
              <Text style={styles.settingDesc}>
                O momento fica associado à tua localização atual. Podes ajustá-la no passo seguinte.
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
              onValueChange={setSaveToGallery}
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
    height: 310,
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
    maxWidth: '65%',
  },
  locPillText: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.surface },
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
  captureLabel: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.text },
  videoControls: { gap: 10 },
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
