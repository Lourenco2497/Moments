import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  ArrowUp,
  Bookmark,
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  Pause,
  Play,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MomentsMap } from '@/components/map/MomentsMap';
import { resolveMapImageUri } from '@/components/map/resolveImageUri';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ModalDialog } from '@/components/ui/ModalDialog';
import { formatRelativeTime } from '@/components/ui/MomentCard';
import { useBackfillMomentThumbnails } from '@/hooks/useBackfillMomentThumbnails';
import { MOCK_ROUTES } from '@/mocks/data';
import { walksService } from '@/services/walksService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { lineToLatLngs, toLatLng } from '@/types/geo';
import { Moment } from '@/types/models';

export default function ActiveWalkScreen() {
  const router = useRouter();
  const activeWalk = useAppStore((s) => s.activeWalk);
  const moments = useAppStore((s) => s.moments);
  const savedPlaceIds = useAppStore((s) => s.savedPlaceIds);
  const togglePauseWalk = useAppStore((s) => s.togglePauseWalk);
  const toggleSavePlace = useAppStore((s) => s.toggleSavePlace);
  const finishWalk = useAppStore((s) => s.finishWalk);

  const [popupMoments, setPopupMoments] = useState<Moment[]>([]);
  const [popupIndex, setPopupIndex] = useState(0);
  const [detailMoment, setDetailMoment] = useState<Moment | null>(null);
  const [confirmFinishVisible, setConfirmFinishVisible] = useState(false);

  const popupMoment = popupMoments[popupIndex] ?? null;

  const route = useMemo(
    () => (activeWalk ? MOCK_ROUTES.find((r) => r.id === activeWalk.routeId) ?? null : null),
    [activeWalk]
  );

  const coords = useMemo(() => (route ? lineToLatLngs(route.geometry) : []), [route]);

  const routeMoments = useMemo(() => {
    if (!route) return [];
    return moments.filter((m) => m.routeId === route.id && m.visibility !== 'private');
  }, [moments, route]);

  useBackfillMomentThumbnails(routeMoments);

  if (!activeWalk || !route) {
    return (
      <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
        <View style={styles.emptyWrap}>
          <EmptyState
            title="Nenhum passeio em curso"
            subtitle="Escolhe um percurso no mapa para iniciar a navegação e capturar momentos."
          />
          <Button
            label="Explorar percursos"
            onPress={() => router.replace('/(tabs)/explorar')}
          />
        </View>
      </SafeAreaView>
    );
  }

  const isPaused = activeWalk.status === 'paused';
  const userCoord =
    coords.length > 0
      ? coords[Math.min(activeWalk.trackIndex, coords.length - 1)]
      : undefined;

  const remainingKm = Math.max(0, activeWalk.distanceTotalKm - activeWalk.distanceDoneKm);
  const progressPct = Math.min(
    100,
    Math.round((activeWalk.distanceDoneKm / Math.max(0.1, activeWalk.distanceTotalKm)) * 100)
  );
  const elapsedMinutes = Math.max(1, Math.round(activeWalk.elapsedSeconds / 60));

  const handleTogglePause = () => {
    if (process.env.EXPO_OS === 'ios') {
      Haptics.selectionAsync();
    }
    togglePauseWalk();
  };

  const handleConfirmFinish = async () => {
    setConfirmFinishVisible(false);
    const completed = finishWalk();
    if (completed) {
      await walksService.saveCompletedWalk(completed);
      if (process.env.EXPO_OS === 'ios') {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      router.replace({ pathname: '/walk/summary', params: { walkId: completed.id } });
    }
  };

  const detailPlaceKey = detailMoment ? `place-${detailMoment.id}` : '';
  const detailPlaceSaved = detailMoment ? savedPlaceIds.includes(detailPlaceKey) : false;

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      {/* Top HUD Bar */}
      <View style={styles.hud}>
        <View style={styles.hudTopRow}>
          <Text style={styles.hudTitle} numberOfLines={1}>
            {isPaused ? 'Passeio em pausa' : 'O teu passeio'}
          </Text>
          <View style={styles.hudActions}>
            <Pressable onPress={handleTogglePause} style={styles.pauseBtn}>
              {isPaused ? (
                <Play size={13} color={COLORS.primary} fill={COLORS.primary} />
              ) : (
                <Pause size={13} color={COLORS.primary} />
              )}
              <Text style={styles.pauseBtnText}>{isPaused ? 'Retomar' : 'Pausar'}</Text>
            </Pressable>
            <Pressable
              onPress={() => setConfirmFinishVisible(true)}
              style={styles.finishBtn}>
              <Text style={styles.finishBtnText}>Terminar</Text>
            </Pressable>
          </View>
        </View>

        <Text style={styles.routeTitle} numberOfLines={1}>
          {route.title}
        </Text>
        <Text style={styles.progressText}>
          {activeWalk.distanceDoneKm.toFixed(1).replace('.', ',')} km feitos ·{' '}
          {remainingKm.toFixed(1).replace('.', ',')} km por percorrer · {elapsedMinutes} min
        </Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${Math.max(6, progressPct)}%` }]} />
        </View>
      </View>

      {/* Interactive Walk Map */}
      <View style={styles.mapWrap}>
        <MomentsMap
          routes={[{ id: route.id, title: route.title, coords }]}
          moments={routeMoments.map((m) => ({
            id: m.id,
            title: m.title,
            coord: toLatLng(m.geometry),
            imageUrl: resolveMapImageUri(m.imageUri, m.thumbnailUri),
          }))}
          selectedRouteId={route.id}
          userCoord={userCoord}
          focusCoord={userCoord}
          focusBoundsCoords={activeWalk.trackIndex === 0 ? coords : null}
          showPois={false}
          interactiveControls={false}
          onSelectMomentCluster={(ids) => {
            const matched = ids
              .map((id) => routeMoments.find((m) => m.id === id))
              .filter((m): m is Moment => Boolean(m));
            setPopupMoments(matched);
            setPopupIndex(0);
          }}
          onMapTap={() => setPopupMoments([])}
        />

        {/* Direction / Paused Overlay Card */}
        <View style={styles.directionOverlay} pointerEvents="none">
          <View style={styles.directionCard}>
            <View style={styles.directionIcon}>
              {isPaused ? (
                <Pause size={18} color={COLORS.primary} />
              ) : (
                <ArrowUp size={18} color={COLORS.primary} />
              )}
            </View>
            <View style={styles.directionTexts}>
              <Text style={styles.directionOverline}>
                {isPaused ? 'PASSEIO EM PAUSA' : 'PRÓXIMA INDICAÇÃO'}
              </Text>
              <Text style={styles.directionMain}>
                {isPaused ? 'Retoma quando quiseres' : 'Segue em frente'}
              </Text>
              <Text style={styles.directionSub} numberOfLines={1}>
                {isPaused
                  ? 'Podes explorar os momentos e retomar depois.'
                  : `Pelo percurso ${route.title}`}
              </Text>
            </View>
          </View>

          <View style={styles.momentsCountPill}>
            <Text style={styles.momentsCountText}>
              {routeMoments.length}{' '}
              {routeMoments.length === 1 ? 'momento no teu caminho' : 'momentos no teu caminho'}
            </Text>
          </View>
        </View>

        {/* Explore App Floating Chip */}
        {!popupMoment ? (
          <Pressable
            onPress={() => router.replace('/(tabs)')}
            style={styles.exploreChip}
            accessibilityLabel="Explorar aplicação">
            <Compass size={15} color={COLORS.primary} />
            <Text style={styles.exploreChipText}>Explorar aplicação</Text>
          </Pressable>
        ) : null}

        {/* Floating Moment / Stacked Cluster Pop-up (Figma 523:84) */}
        {popupMoment ? (
          <View style={styles.popupWrap}>
            <View style={styles.popupCard}>
              <Pressable
                onPress={() => setPopupMoments([])}
                style={styles.popupClose}
                accessibilityLabel="Fechar pop-up">
                <X size={16} color={COLORS.primary} />
              </Pressable>
              <Text style={styles.popupOverline}>
                {popupMoments.length > 1
                  ? `${popupMoments.length} MOMENTOS NESTE LOCAL · ${popupIndex + 1}/${popupMoments.length}`
                  : 'PERTO DE TI · 120 M'}
              </Text>
              <View style={styles.popupRow}>
                <Image
                  source={
                    typeof popupMoment.imageUri === 'number'
                      ? popupMoment.imageUri
                      : { uri: popupMoment.imageUri }
                  }
                  style={styles.popupThumb}
                  contentFit="cover"
                />
                <View style={styles.popupBody}>
                  {popupMoment.category ? (
                    <Text style={styles.popupCategory}>{popupMoment.category.toUpperCase()}</Text>
                  ) : null}
                  <Text style={styles.popupTitle} numberOfLines={1}>
                    {popupMoment.title}
                  </Text>
                  <Text style={styles.popupLoc} numberOfLines={1}>
                    {popupMoment.locationName}
                  </Text>
                  <Text style={styles.popupDesc} numberOfLines={2}>
                    {popupMoment.description}
                  </Text>
                </View>
              </View>
              <View style={styles.popupFooter}>
                <Text style={styles.popupAuthor} numberOfLines={1}>
                  {popupMoment.authorName} · {formatRelativeTime(popupMoment.createdAt)}
                </Text>
                <View style={styles.popupFooterBtns}>
                  {popupMoments.length > 1 ? (
                    <View style={styles.pagerRow}>
                      <Pressable
                        onPress={() =>
                          setPopupIndex(
                            (i) => (i - 1 + popupMoments.length) % popupMoments.length
                          )
                        }
                        style={styles.pagerBtn}
                        accessibilityLabel="Momento anterior">
                        <ChevronLeft size={15} color={COLORS.primary} />
                      </Pressable>
                      <Pressable
                        onPress={() =>
                          setPopupIndex((i) => (i + 1) % popupMoments.length)
                        }
                        style={styles.pagerBtn}
                        accessibilityLabel="Momento seguinte">
                        <ChevronRight size={15} color={COLORS.primary} />
                      </Pressable>
                    </View>
                  ) : null}
                  <Pressable
                    onPress={() => {
                      const target = popupMoment;
                      setPopupMoments([]);
                      setDetailMoment(target);
                    }}
                    style={styles.popupViewBtn}>
                    <Text style={styles.popupViewText}>Ver momento</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
        ) : null}
      </View>

      {/* Sticky Capture Footer */}
      <View style={styles.footer}>
        <Button
          label="Capturar o meu momento"
          size="lg"
          icon={<Camera size={18} color={COLORS.surface} />}
          onPress={() => router.push('/capture')}
        />
        <Text style={styles.footerHint}>
          A fotografia fica associada à tua localização atual.
        </Text>
      </View>

      {/* Moment Detail Modal (Figma 511:550) */}
      <ModalDialog
        visible={Boolean(detailMoment)}
        title={detailMoment?.title ?? 'Momento da comunidade'}
        onClose={() => setDetailMoment(null)}>
        {detailMoment ? (
          <View style={styles.detailContent}>
            <Image
              source={
                typeof detailMoment.imageUri === 'number'
                  ? detailMoment.imageUri
                  : { uri: detailMoment.imageUri }
              }
              style={styles.detailPhoto}
              contentFit="cover"
            />
            <Text style={styles.detailMeta}>
              {detailMoment.authorName} · {formatRelativeTime(detailMoment.createdAt)}
            </Text>
            <Text style={styles.detailProximity}>
              {detailMoment.locationName} · A 120 m de ti
            </Text>
            <Text style={styles.detailDesc}>{detailMoment.description}</Text>

            <Button
              label={detailPlaceSaved ? 'Local guardado' : 'Guardar este local'}
              variant="outline"
              size="sm"
              icon={
                <Bookmark
                  size={15}
                  color={COLORS.primary}
                  fill={detailPlaceSaved ? COLORS.primary : 'none'}
                />
              }
              onPress={() => toggleSavePlace(detailPlaceKey)}
            />
            <Button
              label="Partilhar a minha experiência"
              size="md"
              onPress={() => {
                setDetailMoment(null);
                router.push('/capture');
              }}
            />
          </View>
        ) : null}
      </ModalDialog>

      {/* Confirm Finish Walk Modal (Figma 691:127) */}
      <ModalDialog
        visible={confirmFinishVisible}
        title="Queres terminar o passeio?"
        onClose={() => setConfirmFinishVisible(false)}>
        <Text style={styles.confirmBody}>
          O passeio atual será guardado no teu perfil.
        </Text>
        <View style={styles.confirmActions}>
          <Button
            label="Voltar"
            variant="outline"
            onPress={() => setConfirmFinishVisible(false)}
            style={{ flex: 1 }}
          />
          <Button
            label="Terminar passeio"
            variant="destructive"
            onPress={handleConfirmFinish}
            style={{ flex: 1 }}
          />
        </View>
      </ModalDialog>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  emptyWrap: { flex: 1, padding: SPACING.md, justifyContent: 'center', gap: SPACING.md },
  hud: {
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    gap: 4,
  },
  hudTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  hudTitle: { fontFamily: FONTS.heading, fontSize: 18, color: COLORS.primary, flex: 1 },
  hudActions: { flexDirection: 'row', gap: 8 },
  pauseBtn: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  pauseBtnText: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.primary },
  finishBtn: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.dangerBorder,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  finishBtnText: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.danger },
  routeTitle: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.primary },
  progressText: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
  progressTrack: {
    height: 5,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.tintGreen,
    overflow: 'hidden',
    marginTop: 4,
  },
  progressFill: { height: '100%', backgroundColor: COLORS.primary },
  mapWrap: { flex: 1, position: 'relative' },
  directionOverlay: {
    position: 'absolute',
    top: SPACING.sm,
    left: SPACING.md,
    right: SPACING.md,
    gap: 8,
  },
  directionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  directionIcon: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  directionTexts: { flex: 1 },
  directionOverline: {
    fontFamily: FONTS.heading,
    fontSize: 10,
    letterSpacing: 0.5,
    color: COLORS.textMuted,
  },
  directionMain: { fontFamily: FONTS.heading, fontSize: 16, color: COLORS.primary },
  directionSub: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
  momentsCountPill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  momentsCountText: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.primary },
  exploreChip: {
    position: 'absolute',
    right: SPACING.md,
    bottom: SPACING.md,
    height: 42,
    paddingHorizontal: 14,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  exploreChipText: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.primary },
  popupWrap: {
    position: 'absolute',
    left: SPACING.md,
    right: SPACING.md,
    bottom: SPACING.sm,
  },
  popupCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 8,
    shadowColor: '#000',
    shadowOpacity: 0.16,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  popupClose: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  popupOverline: { fontFamily: FONTS.heading, fontSize: 10, color: COLORS.textMuted },
  popupRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  popupThumb: { width: 82, height: 82, borderRadius: RADIUS.sm, backgroundColor: COLORS.tintGreen },
  popupBody: { flex: 1, gap: 2, paddingRight: 26 },
  popupCategory: { fontFamily: FONTS.heading, fontSize: 10, color: COLORS.secondary },
  popupTitle: { fontFamily: FONTS.heading, fontSize: 14, color: COLORS.primary },
  popupLoc: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.text },
  popupDesc: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
  popupFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 2,
  },
  popupAuthor: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted, flex: 1 },
  popupFooterBtns: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pagerRow: { flexDirection: 'row', gap: 4 },
  pagerBtn: {
    width: 32,
    height: 32,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  popupViewBtn: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  popupViewText: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.primary },
  footer: {
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.md,
    paddingTop: 10,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    gap: 6,
  },
  footerHint: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  detailContent: { gap: 10 },
  detailPhoto: { width: '100%', height: 185, borderRadius: RADIUS.sm, backgroundColor: COLORS.tintGreen },
  detailMeta: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.textMuted },
  detailProximity: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.primary },
  detailDesc: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.text, lineHeight: 20 },
  confirmBody: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.textMuted, lineHeight: 20 },
  confirmActions: { flexDirection: 'row', gap: 10 },
});
