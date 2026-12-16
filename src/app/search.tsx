import { useRouter } from 'expo-router';
import { Compass, MapPin, Search as SearchIcon } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { TextInputField } from '@/components/ui/TextInputField';
import { routesService } from '@/services/routesService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { PointOfInterest, TrailRoute } from '@/types/models';

const SUGGESTIONS = ['Passadiços', 'Costa Nova', 'Salinas', 'BioRia', 'BUGA', 'Farol'];

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [routes, setRoutes] = useState<TrailRoute[]>([]);
  const [pois, setPois] = useState<PointOfInterest[]>([]);
  const moments = useAppStore((s) => s.moments);

  useEffect(() => {
    routesService.listRoutes().then(setRoutes);
    routesService.listPois().then(setPois);
  }, []);

  const results = useMemo(
    () =>
      routesService.searchLocalCatalog(
        query,
        routes,
        pois,
        moments.filter((m) => m.visibility !== 'private')
      ),
    [query, routes, pois, moments]
  );

  const hasResults =
    results.routes.length > 0 || results.pois.length > 0 || results.moments.length > 0;

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Pesquisar" />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <TextInputField
          placeholder="Pesquisar percursos, locais ou momentos..."
          value={query}
          onChangeText={setQuery}
          autoFocus
          leadingIcon={<SearchIcon size={18} color={COLORS.textMuted} />}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.suggestions}>
          {SUGGESTIONS.map((item) => (
            <Chip
              key={item}
              label={item}
              active={query.toLowerCase() === item.toLowerCase()}
              onPress={() => setQuery(query === item ? '' : item)}
            />
          ))}
        </ScrollView>

        {!hasResults ? (
          <EmptyState
            title="Sem resultados"
            subtitle={`Não encontrámos percursos, locais ou momentos para «${query}».`}
          />
        ) : (
          <View style={styles.groups}>
            {results.routes.length > 0 ? (
              <View style={styles.group}>
                <Text style={styles.groupTitle}>Percursos ({results.routes.length})</Text>
                {results.routes.map((r) => (
                  <Pressable
                    key={r.id}
                    onPress={() => router.push({ pathname: '/route/[id]', params: { id: r.id } })}
                    style={styles.resultCard}>
                    <Compass size={18} color={COLORS.primary} />
                    <View style={styles.resultTexts}>
                      <Text style={styles.resultTitle}>{r.title}</Text>
                      <Text style={styles.resultSub}>
                        {r.area} · {r.distanceKm} km · {r.difficulty}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            ) : null}

            {results.pois.length > 0 ? (
              <View style={styles.group}>
                <Text style={styles.groupTitle}>Pontos de interesse ({results.pois.length})</Text>
                {results.pois.map((p) => (
                  <Pressable
                    key={p.id}
                    onPress={() => router.push({ pathname: '/poi/[id]', params: { id: p.id } })}
                    style={styles.resultCard}>
                    <MapPin size={18} color={COLORS.primary} />
                    <View style={styles.resultTexts}>
                      <Text style={styles.resultTitle}>{p.name}</Text>
                      <Text style={styles.resultSub}>{p.category} · Aveiro</Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            ) : null}

            {results.moments.length > 0 ? (
              <View style={styles.group}>
                <Text style={styles.groupTitle}>Momentos ({results.moments.length})</Text>
                {results.moments.map((m) => (
                  <Pressable
                    key={m.id}
                    onPress={() => router.push({ pathname: '/moment/[id]', params: { id: m.id } })}
                    style={styles.resultCard}>
                    <View style={styles.resultTexts}>
                      <Text style={styles.resultTitle}>{m.title}</Text>
                      <Text style={styles.resultSub}>
                        {m.locationName} · {m.authorName}
                      </Text>
                    </View>
                  </Pressable>
                ))}
              </View>
            ) : null}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.md },
  suggestions: { gap: 8 },
  groups: { gap: SPACING.lg },
  group: { gap: 8 },
  groupTitle: { fontFamily: FONTS.heading, fontSize: 15, color: COLORS.primary },
  resultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
  },
  resultTexts: { flex: 1 },
  resultTitle: { fontFamily: FONTS.subheading, fontSize: 14, color: COLORS.text },
  resultSub: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
});
