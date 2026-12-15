import { Bookmark, MapPin, Play } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { routesService } from '@/services/routesService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { PointOfInterest, TrailRoute } from '@/types/models';

export default function ExplorarScreen() {
  const [routes, setRoutes] = useState<TrailRoute[]>([]);
  const [pois, setPois] = useState<PointOfInterest[]>([]);
  const [mode, setMode] = useState<'routes' | 'pois'>('routes');

  const savedRouteIds = useAppStore((s) => s.savedRouteIds);
  const toggleSaveRoute = useAppStore((s) => s.toggleSaveRoute);
  const startWalk = useAppStore((s) => s.startWalk);

  useEffect(() => {
    routesService.listRoutes().then(setRoutes);
    routesService.listPois().then(setPois);
  }, []);

  return (
    <View style={styles.screen}>
      <AppHeader title="Explorar Aveiro" />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.toggleRow}>
          <Pressable
            onPress={() => setMode('routes')}
            style={[styles.chip, mode === 'routes' && styles.chipActive]}>
            <Text style={[styles.chipText, mode === 'routes' && styles.chipTextActive]}>
              Percursos ({routes.length})
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setMode('pois')}
            style={[styles.chip, mode === 'pois' && styles.chipActive]}>
            <Text style={[styles.chipText, mode === 'pois' && styles.chipTextActive]}>
              Pontos de interesse ({pois.length})
            </Text>
          </Pressable>
        </View>

        {mode === 'routes'
          ? routes.map((route) => {
              const saved = savedRouteIds.includes(route.id);
              return (
                <View key={route.id} style={styles.card}>
                  <Text style={styles.area}>{route.area}</Text>
                  <Text style={styles.title}>{route.title}</Text>
                  <Text style={styles.meta}>
                    {route.distanceKm} km · {route.durationLabel} · {route.difficulty} · {route.type}
                  </Text>
                  <Text style={styles.summary}>{route.summary}</Text>

                  <View style={styles.cardActions}>
                    <Pressable
                      onPress={() => startWalk(route.id, route.title, route.distanceKm)}
                      style={styles.primaryBtn}>
                      <Play size={15} color={COLORS.surface} fill={COLORS.surface} />
                      <Text style={styles.primaryBtnText}>Iniciar percurso</Text>
                    </Pressable>
                    <Pressable
                      onPress={() => toggleSaveRoute(route.id)}
                      style={[styles.iconBtn, saved && styles.iconBtnActive]}>
                      <Bookmark
                        size={18}
                        color={saved ? COLORS.primary : COLORS.textMuted}
                        fill={saved ? COLORS.primary : 'none'}
                      />
                    </Pressable>
                  </View>
                </View>
              );
            })
          : pois.map((poi) => (
              <View key={poi.id} style={styles.card}>
                <View style={styles.poiHeader}>
                  <MapPin size={16} color={COLORS.primary} />
                  <Text style={styles.area}>{poi.category}</Text>
                </View>
                <Text style={styles.title}>{poi.name}</Text>
                <Text style={styles.summary}>{poi.summary}</Text>
              </View>
            ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, paddingBottom: SPACING.lg },
  toggleRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.text },
  chipTextActive: { color: COLORS.surface },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  poiHeader: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  area: { fontFamily: FONTS.subheading, fontSize: 11, color: COLORS.primary, textTransform: 'uppercase' },
  title: { fontFamily: FONTS.heading, fontSize: 18, color: COLORS.text, marginTop: 4 },
  meta: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.neutral, marginTop: 4 },
  summary: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.textMuted, marginTop: 8, lineHeight: 20 },
  cardActions: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: SPACING.md },
  primaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingVertical: 11,
    borderRadius: RADIUS.md,
  },
  primaryBtnText: { fontFamily: FONTS.subheading, fontSize: 14, color: COLORS.surface },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBtnActive: { backgroundColor: COLORS.surfaceTint, borderColor: COLORS.primary },
});
