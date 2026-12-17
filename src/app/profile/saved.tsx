import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Bookmark, MapPin } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MOCK_POIS, MOCK_ROUTES } from '@/mocks/data';
import { MOCK_IMAGES, MockImageKey } from '@/mocks/images';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

export default function ProfileSavedScreen() {
  const router = useRouter();
  const [tab, setTab] = useState<'routes' | 'places'>('routes');

  const moments = useAppStore((s) => s.moments);
  const savedRouteIds = useAppStore((s) => s.savedRouteIds);
  const savedPlaceIds = useAppStore((s) => s.savedPlaceIds);
  const toggleSaveRoute = useAppStore((s) => s.toggleSaveRoute);
  const toggleSavePlace = useAppStore((s) => s.toggleSavePlace);

  const savedRoutes = useMemo(
    () => MOCK_ROUTES.filter((r) => savedRouteIds.includes(r.id)),
    [savedRouteIds]
  );

  const resolvedPlaces = useMemo(() => {
    return savedPlaceIds
      .map((placeId) => {
        if (placeId.startsWith('place-')) {
          const momentId = placeId.slice(6);
          const m = moments.find((item) => item.id === momentId);
          if (!m) return null;
          return {
            placeId,
            name: m.locationName,
            subtitle: `${m.title}${m.routeName ? ` · ${m.routeName}` : ''}`,
            onOpen: () => router.push({ pathname: '/moment/[id]', params: { id: m.id } }),
          };
        }
        const poi = MOCK_POIS.find((p) => p.id === placeId);
        if (!poi) return null;
        return {
          placeId,
          name: poi.name,
          subtitle: `${poi.category} · Aveiro`,
          onOpen: () => router.push({ pathname: '/poi/[id]', params: { id: poi.id } }),
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [savedPlaceIds, moments, router]);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Favoritos" hideProfile />

      <View style={styles.filterBar}>
        <Chip
          label={`Percursos (${savedRoutes.length})`}
          active={tab === 'routes'}
          onPress={() => setTab('routes')}
        />
        <Chip
          label={`Locais (${resolvedPlaces.length})`}
          active={tab === 'places'}
          onPress={() => setTab('places')}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {tab === 'routes' ? (
          savedRoutes.length === 0 ? (
            <View style={styles.emptyWrap}>
              <EmptyState
                title="Sem percursos guardados"
                subtitle="Toca no marcador de guardar num percurso para o ter sempre à mão."
              />
              <Button
                label="Explorar percursos"
                onPress={() => router.replace('/(tabs)/explorar')}
              />
            </View>
          ) : (
            savedRoutes.map((route) => (
              <Pressable
                key={route.id}
                onPress={() =>
                  router.push({ pathname: '/route/[id]', params: { id: route.id } })
                }
                style={styles.card}>
                <Image
                  source={MOCK_IMAGES[route.coverKey as MockImageKey] ?? MOCK_IMAGES.passadicos}
                  style={styles.thumb}
                  contentFit="cover"
                />
                <View style={styles.texts}>
                  <Text style={styles.title} numberOfLines={1}>
                    {route.title}
                  </Text>
                  <Text style={styles.sub} numberOfLines={1}>
                    {route.area}
                  </Text>
                  <Text style={styles.meta}>
                    {route.distanceKm.toFixed(1).replace('.', ',')} km · {route.difficulty} ·{' '}
                    {route.durationLabel}
                  </Text>
                </View>
                <Pressable
                  onPress={() => toggleSaveRoute(route.id)}
                  style={styles.bookmarkBtn}
                  accessibilityLabel="Remover dos favoritos">
                  <Bookmark size={18} color={COLORS.primary} fill={COLORS.primary} />
                </Pressable>
              </Pressable>
            ))
          )
        ) : resolvedPlaces.length === 0 ? (
          <View style={styles.emptyWrap}>
            <EmptyState
              title="Sem locais guardados"
              subtitle="Guarda pontos de interesse no mapa ou locais descobertos durante os passeios."
            />
            <Button
              label="Explorar mapa"
              onPress={() => router.replace('/(tabs)/explorar')}
            />
          </View>
        ) : (
          resolvedPlaces.map((place) => (
            <Pressable key={place.placeId} onPress={place.onOpen} style={styles.card}>
              <View style={styles.placeThumb}>
                <MapPin size={22} color={COLORS.primary} />
              </View>
              <View style={styles.texts}>
                <Text style={styles.title} numberOfLines={1}>
                  {place.name}
                </Text>
                <Text style={styles.sub} numberOfLines={2}>
                  {place.subtitle}
                </Text>
              </View>
              <Pressable
                onPress={() => toggleSavePlace(place.placeId)}
                style={styles.bookmarkBtn}
                accessibilityLabel="Remover local dos favoritos">
                <Bookmark size={18} color={COLORS.primary} fill={COLORS.primary} />
              </Pressable>
            </Pressable>
          ))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  filterBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  content: { padding: SPACING.md, gap: SPACING.sm, flexGrow: 1 },
  emptyWrap: { flex: 1, justifyContent: 'center', gap: SPACING.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.tintGreen,
  },
  placeThumb: {
    width: 56,
    height: 56,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: { flex: 1, gap: 2 },
  title: { fontFamily: FONTS.heading, fontSize: 15, color: COLORS.primary },
  sub: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
  meta: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.text, marginTop: 2 },
  bookmarkBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
