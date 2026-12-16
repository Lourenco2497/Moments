import { useLocalSearchParams, useRouter } from 'expo-router';
import { Bookmark, MapPin } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MomentsMap } from '@/components/map/MomentsMap';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { routesService } from '@/services/routesService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { toLatLng } from '@/types/geo';
import { PointOfInterest } from '@/types/models';

export default function PoiDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [poi, setPoi] = useState<PointOfInterest | null>(null);

  const savedPlaceIds = useAppStore((s) => s.savedPlaceIds);
  const toggleSavePlace = useAppStore((s) => s.toggleSavePlace);

  useEffect(() => {
    if (id) {
      routesService.getPoiById(id).then((found) => setPoi(found ?? null));
    }
  }, [id]);

  if (!poi) {
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <AppHeader variant="back" title="Ponto de interesse" />
        <View style={{ padding: SPACING.md }}>
          <EmptyState
            title="Local não encontrado"
            subtitle="Regressa ao mapa para explorar os pontos de interesse de Aveiro."
          />
        </View>
      </SafeAreaView>
    );
  }

  const coord = toLatLng(poi.geometry);
  const saved = savedPlaceIds.includes(poi.id);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title={poi.name} />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.catPill}>
          <MapPin size={14} color={COLORS.primary} />
          <Text style={styles.catText}>{poi.category} · Aveiro</Text>
        </View>

        <Text style={styles.title}>{poi.name}</Text>

        <View style={styles.mapCard}>
          <MomentsMap
            height={220}
            pois={[{ id: poi.id, name: poi.name, category: poi.category, coord }]}
            selectedPoiId={poi.id}
            focusCoord={coord}
            showRoutes={false}
            interactiveControls={false}
          />
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>Sobre este local</Text>
          <Text style={styles.summary}>{poi.summary}</Text>
        </View>

        <View style={styles.actions}>
          <Button
            label="Ver no mapa"
            onPress={() =>
              router.replace({ pathname: '/(tabs)/explorar', params: { poiId: poi.id } })
            }
          />
          {poi.routeId ? (
            <Button
              label="Ver percurso associado"
              variant="outline"
              onPress={() =>
                router.push({ pathname: '/route/[id]', params: { id: poi.routeId! } })
              }
            />
          ) : null}
          <Button
            label={saved ? 'Local guardado' : 'Guardar este local'}
            variant="subtle"
            icon={
              <Bookmark
                size={16}
                color={COLORS.primary}
                fill={saved ? COLORS.primary : 'none'}
              />
            }
            onPress={() => toggleSavePlace(poi.id)}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.md },
  catPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.tintGreen,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  catText: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.primary },
  title: { fontFamily: FONTS.heading, fontSize: 24, color: COLORS.primary },
  mapCard: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 6,
  },
  cardTitle: { fontFamily: FONTS.heading, fontSize: 16, color: COLORS.primary },
  summary: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.text, lineHeight: 21 },
  actions: { gap: 10, marginTop: SPACING.xs },
});
