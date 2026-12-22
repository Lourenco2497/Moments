import { Image } from 'expo-image';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Bookmark, Clock, Compass, Maximize2, Play, Route, Share2, Sparkles, X } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MomentsMap } from '@/components/map/MomentsMap';
import { resolveMapImageUri } from '@/components/map/resolveImageUri';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { ModalDialog } from '@/components/ui/ModalDialog';
import { MomentCard } from '@/components/ui/MomentCard';
import { useBackfillMomentThumbnails } from '@/hooks/useBackfillMomentThumbnails';
import { routesService } from '@/services/routesService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { lineToLatLngs, toLatLng } from '@/types/geo';
import { Moment, TrailRoute } from '@/types/models';

const ROUTE_MOMENT_FILTERS = ['Todas as fotos', 'Paisagem', 'Observação de fauna', 'Pôr do sol', 'Ciclismo', 'Em família'];

export default function RouteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [route, setRoute] = useState<TrailRoute | null>(null);
  const [categoryFilter, setCategoryFilter] = useState('Todas as fotos');
  const [clusterMoments, setClusterMoments] = useState<Moment[]>([]);
  const [isMapInteracting, setIsMapInteracting] = useState(false);
  const [mapExpanded, setMapExpanded] = useState(false);

  const moments = useAppStore((s) => s.moments);
  const savedRouteIds = useAppStore((s) => s.savedRouteIds);
  const toggleSaveRoute = useAppStore((s) => s.toggleSaveRoute);
  const toggleLikeMoment = useAppStore((s) => s.toggleLikeMoment);
  const startWalk = useAppStore((s) => s.startWalk);
  const showToast = useAppStore((s) => s.showToast);

  useEffect(() => {
    if (id) {
      routesService.getRouteById(id).then((found) => setRoute(found ?? null));
    }
  }, [id]);

  const routeMoments = useMemo(() => {
    if (!route) return [];
    const base = moments.filter((m) => m.routeId === route.id && m.visibility !== 'private');
    if (categoryFilter === 'Todas as fotos') return base;
    return base.filter((m) => m.category === categoryFilter);
  }, [moments, route, categoryFilter]);

  useBackfillMomentThumbnails(routeMoments);

  const coords = useMemo(() => (route ? lineToLatLngs(route.geometry) : []), [route]);

  const mapRoutes = useMemo(
    () => (route ? [{ id: route.id, title: route.title, coords }] : []),
    [route, coords]
  );

  const mapMoments = useMemo(
    () =>
      routeMoments.map((m) => ({
        id: m.id,
        title: m.title,
        coord: toLatLng(m.geometry),
        imageUrl: resolveMapImageUri(m.imageUri, m.thumbnailUri),
      })),
    [routeMoments]
  );

  if (!route) {
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <AppHeader variant="back" title="Detalhe do percurso" />
        <View style={styles.emptyWrap}>
          <EmptyState
            title="Percurso não encontrado"
            subtitle="Volta ao mapa para escolher outro percurso em Aveiro."
          />
        </View>
      </SafeAreaView>
    );
  }

  const isSaved = savedRouteIds.includes(route.id);

  const handleShare = async () => {
    const msg = `${route.title} (${route.distanceKm} km · ${route.difficulty}) — Moments Aveiro`;
    try {
      await Share.share({ message: msg });
    } catch {
      await Clipboard.setStringAsync(msg);
      showToast('Ligação do percurso copiada');
    }
  };

  const handleStartWalk = () => {
    startWalk(route.id, route.title, route.distanceKm);
    router.push('/walk/active');
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Detalhe do percurso" />

      <ScrollView
        contentContainerStyle={styles.content}
        scrollEnabled={!isMapInteracting}
        showsVerticalScrollIndicator={false}>
        <View style={styles.areaRow}>
          <Compass size={14} color={COLORS.primary} />
          <Text style={styles.areaText}>{route.area}</Text>
        </View>

        <Text style={styles.title}>{route.title}</Text>

        <View style={styles.badges}>
          <View style={styles.badgePrimary}>
            <Clock size={13} color={COLORS.surface} />
            <Text style={styles.badgePrimaryText}>
              {route.difficulty} · {route.distanceKm.toFixed(1).replace('.', ',')} km
            </Text>
          </View>
          <View style={styles.badgeLight}>
            <Route size={13} color={COLORS.primary} />
            <Text style={styles.badgeLightText}>{route.type}</Text>
          </View>
          <View style={styles.badgeLight}>
            <Text style={styles.badgeLightText}>{route.durationLabel}</Text>
          </View>
        </View>

        <View style={styles.mapCard}>
          <View
            onTouchStart={() => setIsMapInteracting(true)}
            onTouchEnd={() => setIsMapInteracting(false)}
            onTouchCancel={() => setIsMapInteracting(false)}>
            <MomentsMap
              height={280}
              routes={mapRoutes}
              moments={mapMoments}
              selectedRouteId={route.id}
              focusBoundsCoords={coords}
              showPois={false}
              interactiveControls={true}
              onSelectMomentCluster={(ids) => {
                if (ids.length === 1) {
                  router.push({ pathname: '/moment/[id]', params: { id: ids[0] } });
                  return;
                }
                const matched = ids
                  .map((mId) => routeMoments.find((m) => m.id === mId))
                  .filter((m): m is Moment => Boolean(m));
                setClusterMoments(matched);
              }}
            />
          </View>
          <View style={styles.mapFooter}>
            <Text style={styles.surfaceText} numberOfLines={2}>
              Piso: {route.surface}
            </Text>
            <Pressable
              onPress={() => setMapExpanded(true)}
              style={styles.expandMapBtn}
              accessibilityLabel="Expandir mapa">
              <Maximize2 size={14} color={COLORS.primary} />
              <Text style={styles.expandMapText}>Expandir mapa</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <Text style={styles.cardHeading}>Sobre o percurso</Text>
          <Text style={styles.summary}>{route.summary}</Text>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.tipsHeader}>
            <Sparkles size={16} color={COLORS.primary} />
            <Text style={styles.cardHeading}>Dicas úteis</Text>
          </View>
          {route.tips.map((tip) => (
            <Text key={tip} style={styles.tipItem}>
              • {tip}
            </Text>
          ))}
        </View>

        <Text style={styles.momentsHeading}>Momentos neste percurso ({routeMoments.length})</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}>
          {ROUTE_MOMENT_FILTERS.map((cat) => (
            <Chip
              key={cat}
              label={cat}
              active={categoryFilter === cat}
              onPress={() => setCategoryFilter(cat)}
            />
          ))}
        </ScrollView>

        <View style={styles.momentsList}>
          {routeMoments.length === 0 ? (
            <EmptyState
              title="Sem momentos nesta categoria"
              subtitle="Seleciona outra categoria para ver as partilhas deste percurso."
            />
          ) : (
            routeMoments.map((m) => (
              <MomentCard
                key={m.id}
                moment={m}
                onPressCard={() =>
                  router.push({ pathname: '/moment/[id]', params: { id: m.id } })
                }
                onToggleLike={() => toggleLikeMoment(m.id)}
                onPressComments={() =>
                  router.push({ pathname: '/moment/[id]', params: { id: m.id } })
                }
                onPressShare={() => showToast('Usa o botão Partilhar no ecrã do momento')}
              />
            ))
          )}
        </View>
      </ScrollView>

      <View style={styles.stickyFooter}>
        <Button
          label="Iniciar percurso"
          size="md"
          icon={<Play size={16} color={COLORS.surface} fill={COLORS.surface} />}
          onPress={handleStartWalk}
          style={styles.startBtn}
        />
        <Pressable
          onPress={() => toggleSaveRoute(route.id)}
          style={[styles.squareBtn, isSaved && styles.squareBtnActive]}
          accessibilityLabel="Guardar percurso">
          <Bookmark
            size={20}
            color={COLORS.primary}
            fill={isSaved ? COLORS.primary : 'none'}
          />
        </Pressable>
        <Pressable
          onPress={handleShare}
          style={styles.squareBtn}
          accessibilityLabel="Partilhar percurso">
          <Share2 size={20} color={COLORS.text} />
        </Pressable>
      </View>

      <Modal
        visible={mapExpanded}
        animationType="slide"
        onRequestClose={() => setMapExpanded(false)}>
        <SafeAreaView style={styles.fullscreenMapScreen} edges={['top', 'bottom']}>
          <View style={styles.fullscreenHeader}>
            <Text style={styles.fullscreenTitle} numberOfLines={1}>
              {route.title}
            </Text>
            <Pressable
              onPress={() => setMapExpanded(false)}
              style={styles.fullscreenCloseBtn}
              accessibilityLabel="Fechar mapa expandido">
              <X size={20} color={COLORS.primary} />
            </Pressable>
          </View>
          <View style={styles.fullscreenMapBody}>
            <MomentsMap
              routes={mapRoutes}
              moments={mapMoments}
              selectedRouteId={route.id}
              focusBoundsCoords={coords}
              showPois={false}
              interactiveControls={true}
              onSelectMomentCluster={(ids) => {
                if (ids.length === 1) {
                  setMapExpanded(false);
                  router.push({ pathname: '/moment/[id]', params: { id: ids[0] } });
                  return;
                }
                const matched = ids
                  .map((mId) => routeMoments.find((m) => m.id === mId))
                  .filter((m): m is Moment => Boolean(m));
                setMapExpanded(false);
                setClusterMoments(matched);
              }}
            />
          </View>
        </SafeAreaView>
      </Modal>

      <ModalDialog
        visible={clusterMoments.length > 0}
        title={`${clusterMoments.length} momentos neste local`}
        onClose={() => setClusterMoments([])}>
        <View style={styles.clusterList}>
          {clusterMoments.map((m) => (
            <Pressable
              key={m.id}
              onPress={() => {
                setClusterMoments([]);
                router.push({ pathname: '/moment/[id]', params: { id: m.id } });
              }}
              style={styles.clusterRow}>
              <Image
                source={typeof m.imageUri === 'number' ? m.imageUri : { uri: m.imageUri }}
                style={styles.clusterThumb}
                contentFit="cover"
              />
              <View style={styles.clusterTexts}>
                <Text style={styles.clusterTitle} numberOfLines={1}>
                  {m.title}
                </Text>
                <Text style={styles.clusterSub} numberOfLines={1}>
                  {m.authorName} · {m.locationName}
                </Text>
              </View>
            </Pressable>
          ))}
        </View>
      </ModalDialog>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  emptyWrap: { padding: SPACING.md },
  content: { padding: SPACING.md, paddingBottom: 100, gap: SPACING.md },
  areaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  areaText: {
    fontFamily: FONTS.heading,
    fontSize: 12,
    textTransform: 'uppercase',
    color: COLORS.primary,
  },
  title: { fontFamily: FONTS.heading, fontSize: 24, color: COLORS.primary, lineHeight: 30 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badgePrimary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  badgePrimaryText: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.surface },
  badgeLight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  badgeLightText: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.text },
  mapCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  mapFooter: {
    padding: 12,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  surfaceText: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.textMuted, flex: 1 },
  expandMapBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.tintSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  expandMapText: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.primary },
  fullscreenMapScreen: { flex: 1, backgroundColor: COLORS.background },
  fullscreenHeader: {
    height: 58,
    paddingHorizontal: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  fullscreenTitle: { fontFamily: FONTS.heading, fontSize: 17, color: COLORS.primary, flex: 1 },
  fullscreenCloseBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullscreenMapBody: { flex: 1 },
  sectionCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: 6,
  },
  tipsHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  cardHeading: { fontFamily: FONTS.heading, fontSize: 16, color: COLORS.primary },
  summary: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.text, lineHeight: 21 },
  tipItem: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.textMuted, lineHeight: 20 },
  momentsHeading: { fontFamily: FONTS.heading, fontSize: 18, color: COLORS.primary },
  filterRow: { gap: 8 },
  momentsList: { gap: SPACING.md },
  stickyFooter: {
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
    paddingHorizontal: SPACING.md,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  startBtn: { flex: 1 },
  squareBtn: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  squareBtnActive: {
    backgroundColor: COLORS.tintGreen,
    borderColor: COLORS.primary,
  },
  clusterList: { gap: 8 },
  clusterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.background,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 8,
  },
  clusterThumb: { width: 52, height: 52, borderRadius: RADIUS.sm, backgroundColor: COLORS.tintGreen },
  clusterTexts: { flex: 1, gap: 2 },
  clusterTitle: { fontFamily: FONTS.heading, fontSize: 14, color: COLORS.primary },
  clusterSub: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
});
