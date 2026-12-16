import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { MapPin, Search, SlidersHorizontal, X } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MomentsMap } from '@/components/map/MomentsMap';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { MOCK_IMAGES, MockImageKey } from '@/mocks/images';
import { routesService } from '@/services/routesService';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { lineToLatLngs, toLatLng } from '@/types/geo';
import { PointOfInterest, TrailRoute } from '@/types/models';

export default function ExplorarScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ poiId?: string; routeId?: string }>();

  const [routes, setRoutes] = useState<TrailRoute[]>([]);
  const [pois, setPois] = useState<PointOfInterest[]>([]);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showPois, setShowPois] = useState(true);
  const [difficultyFilter, setDifficultyFilter] = useState<'Todos' | 'Fácil' | 'Moderado'>('Todos');
  const [showFilterRow, setShowFilterRow] = useState(false);

  const [selection, setSelection] = useState<{
    key: string;
    routeId: string | null;
    poiId: string | null;
  } | null>(null);

  useEffect(() => {
    routesService.listRoutes().then(setRoutes);
    routesService.listPois().then(setPois);
  }, []);

  const paramKey = `${params.routeId ?? ''}|${params.poiId ?? ''}`;
  const selectedRouteId =
    selection && selection.key === paramKey ? selection.routeId : (params.routeId ?? null);
  const selectedPoiId =
    selection && selection.key === paramKey ? selection.poiId : (params.poiId ?? null);

  const selectRoute = (id: string | null) =>
    setSelection({ key: paramKey, routeId: id, poiId: null });
  const selectPoi = (id: string | null) =>
    setSelection({ key: paramKey, routeId: null, poiId: id });

  const filteredRoutes = useMemo(
    () =>
      difficultyFilter === 'Todos'
        ? routes
        : routes.filter((r) => r.difficulty === difficultyFilter),
    [routes, difficultyFilter]
  );

  const mapRoutes = useMemo(
    () =>
      filteredRoutes.map((r) => ({
        id: r.id,
        title: r.title,
        coords: lineToLatLngs(r.geometry),
      })),
    [filteredRoutes]
  );

  const mapPois = useMemo(
    () =>
      pois.map((p) => ({
        id: p.id,
        name: p.name,
        category: p.category,
        coord: toLatLng(p.geometry),
      })),
    [pois]
  );

  const selectedRoute = useMemo(
    () => routes.find((r) => r.id === selectedRouteId) ?? null,
    [routes, selectedRouteId]
  );
  const selectedPoi = useMemo(
    () => pois.find((p) => p.id === selectedPoiId) ?? null,
    [pois, selectedPoiId]
  );

  const focusBoundsCoords = useMemo(() => {
    if (selectedRoute) return lineToLatLngs(selectedRoute.geometry);
    return null;
  }, [selectedRoute]);

  const focusCoord = useMemo(() => {
    if (selectedPoi) return toLatLng(selectedPoi.geometry);
    return null;
  }, [selectedPoi]);

  return (
    <View style={styles.screen}>
      <AppHeader variant="brand" hideSearch />

      <View style={styles.topControls}>
        <Pressable
          onPress={() => router.push('/search')}
          style={styles.searchBar}
          accessibilityLabel="Pesquisar locais ou percursos">
          <Search size={18} color={COLORS.textMuted} />
          <Text style={styles.searchPlaceholder}>Pesquisar locais ou percursos</Text>
        </Pressable>

        <View style={styles.chipRow}>
          <Chip
            label="Pontos de interesse"
            active={showPois}
            showCheck
            onPress={() => setShowPois((v) => !v)}
          />
          <Chip
            label="Percursos"
            active={showRoutes}
            showCheck
            onPress={() => setShowRoutes((v) => !v)}
          />
          <Pressable
            onPress={() => setShowFilterRow((v) => !v)}
            style={[styles.filterIconBtn, showFilterRow && styles.filterIconBtnActive]}
            accessibilityLabel="Filtros adicionais">
            <SlidersHorizontal
              size={16}
              color={showFilterRow ? COLORS.surface : COLORS.primary}
            />
          </Pressable>
        </View>

        {showFilterRow ? (
          <View style={styles.difficultyRow}>
            {(['Todos', 'Fácil', 'Moderado'] as const).map((level) => (
              <Chip
                key={level}
                label={level === 'Todos' ? 'Todas as dificuldades' : level}
                active={difficultyFilter === level}
                onPress={() => setDifficultyFilter(level)}
              />
            ))}
          </View>
        ) : null}
      </View>

      <View style={styles.mapContainer}>
        <MomentsMap
          routes={mapRoutes}
          pois={mapPois}
          selectedRouteId={selectedRouteId}
          selectedPoiId={selectedPoiId}
          showRoutes={showRoutes}
          showPois={showPois}
          focusCoord={focusCoord}
          focusBoundsCoords={focusBoundsCoords}
          onSelectRoute={(id) => selectRoute(id)}
          onSelectPoi={(id) => selectPoi(id)}
          onMapTap={() => selectRoute(null)}
        />

        <View style={styles.bottomCardWrap}>
          {selectedRoute ? (
            <View style={styles.previewCard}>
              <Pressable
                onPress={() => selectRoute(null)}
                style={styles.closeBtn}
                accessibilityLabel="Fechar cartão">
                <X size={16} color={COLORS.primary} />
              </Pressable>
              <Text style={styles.overline}>PERCURSO SELECIONADO</Text>
              <View style={styles.previewRow}>
                <Image
                  source={MOCK_IMAGES[selectedRoute.coverKey as MockImageKey] ?? MOCK_IMAGES.passadicos}
                  style={styles.thumb}
                  contentFit="cover"
                />
                <View style={styles.previewInfo}>
                  <Text style={styles.previewTitle} numberOfLines={2}>
                    {selectedRoute.title}
                  </Text>
                  <Text style={styles.previewMeta}>
                    {selectedRoute.distanceKm.toFixed(1).replace('.', ',')} km · {selectedRoute.type} ·{' '}
                    {selectedRoute.difficulty}
                  </Text>
                  <Text style={styles.previewSub}>{selectedRoute.momentsCount} memórias</Text>
                </View>
              </View>
              <Button
                label="Ver percurso"
                size="sm"
                onPress={() =>
                  router.push({ pathname: '/route/[id]', params: { id: selectedRoute.id } })
                }
              />
            </View>
          ) : selectedPoi ? (
            <View style={styles.previewCard}>
              <Pressable
                onPress={() => selectPoi(null)}
                style={styles.closeBtn}
                accessibilityLabel="Fechar cartão">
                <X size={16} color={COLORS.primary} />
              </Pressable>
              <Text style={styles.overline}>PONTO DE INTERESSE SELECIONADO</Text>
              <View style={styles.previewRow}>
                <View style={styles.poiThumb}>
                  <MapPin size={26} color={COLORS.primary} />
                </View>
                <View style={styles.previewInfo}>
                  <Text style={styles.previewTitle} numberOfLines={2}>
                    {selectedPoi.name}
                  </Text>
                  <Text style={styles.previewMeta}>{selectedPoi.category} · Aveiro</Text>
                  <Text style={styles.previewDesc} numberOfLines={2}>
                    {selectedPoi.summary}
                  </Text>
                </View>
              </View>
              <Button
                label="Saber mais"
                size="sm"
                onPress={() =>
                  router.push({ pathname: '/poi/[id]', params: { id: selectedPoi.id } })
                }
              />
            </View>
          ) : (
            <View style={styles.idleCard}>
              <Text style={styles.idleTitle}>Explora locais e percursos em Aveiro</Text>
              <Text style={styles.idleSubtitle}>
                Toca num marcador ou traçado no mapa, ou escolhe abaixo:
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.quickRoutes}>
                {filteredRoutes.map((r) => (
                  <Pressable
                    key={r.id}
                    onPress={() => selectRoute(r.id)}
                    style={styles.quickRoutePill}>
                    <Text style={styles.quickRouteText} numberOfLines={1}>
                      {r.title}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topControls: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    gap: SPACING.sm,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  searchBar: {
    height: 44,
    borderRadius: RADIUS.md,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchPlaceholder: {
    fontFamily: FONTS.body,
    fontSize: 14,
    color: COLORS.textMuted,
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterIconBtn: {
    width: 38,
    height: 36,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterIconBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  difficultyRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  mapContainer: {
    flex: 1,
    position: 'relative',
  },
  bottomCardWrap: {
    position: 'absolute',
    left: SPACING.md,
    right: SPACING.md,
    bottom: SPACING.md,
  },
  previewCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 10,
    shadowColor: '#000',
    shadowOpacity: 0.14,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  closeBtn: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 34,
    height: 34,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  overline: {
    fontFamily: FONTS.heading,
    fontSize: 11,
    letterSpacing: 0.5,
    color: COLORS.textMuted,
  },
  previewRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  thumb: {
    width: 78,
    height: 78,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.tintGreen,
  },
  poiThumb: {
    width: 78,
    height: 78,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  previewInfo: {
    flex: 1,
    gap: 3,
    paddingRight: 28,
  },
  previewTitle: {
    fontFamily: FONTS.heading,
    fontSize: 16,
    color: COLORS.primary,
  },
  previewMeta: {
    fontFamily: FONTS.subheading,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  previewSub: {
    fontFamily: FONTS.body,
    fontSize: 12,
    color: COLORS.neutral,
  },
  previewDesc: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
    lineHeight: 17,
  },
  idleCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 6,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  idleTitle: {
    fontFamily: FONTS.heading,
    fontSize: 15,
    color: COLORS.primary,
  },
  idleSubtitle: {
    fontFamily: FONTS.regular,
    fontSize: 12,
    color: COLORS.textMuted,
  },
  quickRoutes: {
    paddingTop: 6,
    gap: 8,
  },
  quickRoutePill: {
    backgroundColor: COLORS.tintSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 12,
    paddingVertical: 6,
    maxWidth: 210,
  },
  quickRouteText: {
    fontFamily: FONTS.subheading,
    fontSize: 12,
    color: COLORS.primary,
  },
});
