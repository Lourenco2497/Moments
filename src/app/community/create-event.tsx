import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Check, Image as ImageIcon, Route as RouteIcon } from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { TextInputField } from '@/components/ui/TextInputField';
import { MOCK_GROUPS, MOCK_ROUTES } from '@/mocks/data';
import { MOCK_IMAGES, MockImageKey } from '@/mocks/images';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';

const COVER_OPTIONS: { key: MockImageKey; label: string }[] = [
  { key: 'sunset', label: 'Pôr do sol' },
  { key: 'passadicos', label: 'Passadiços' },
  { key: 'bicicleta', label: 'Bicicleta' },
  { key: 'costaNova', label: 'Costa Nova' },
  { key: 'farol', label: 'Farol' },
  { key: 'salinas', label: 'Salinas' },
  { key: 'bioria', label: 'BioRia' },
  { key: 'dunas', label: 'Dunas' },
  { key: 'parque', label: 'Parque' },
];

const QUICK_DATES = ['Amanhã · 18:00', 'Sáb · 09:30', 'Dom · 17:00'];
const EVENT_CATEGORIES = ['Caminhadas', 'Ciclismo', 'Corrida em trilho', 'Bem-estar e ioga', 'Desafios eco'];

export default function CreateEventScreen() {
  const { groupId } = useLocalSearchParams<{ groupId?: string }>();
  const router = useRouter();
  const customGroups = useAppStore((s) => s.customGroups);
  const createCommunityEvent = useAppStore((s) => s.createCommunityEvent);
  const showToast = useAppStore((s) => s.showToast);

  const group = useMemo(() => {
    const allGroups = [...customGroups, ...MOCK_GROUPS];
    if (groupId) {
      return allGroups.find((g) => g.id === groupId) ?? null;
    }
    return customGroups[0] ?? MOCK_GROUPS[0] ?? null;
  }, [customGroups, groupId]);

  const [title, setTitle] = useState('');
  const [dateLabel, setDateLabel] = useState('Sáb · 09:30');
  const [place, setPlace] = useState('');
  const [description, setDescription] = useState('');
  const [selectedRouteId, setSelectedRouteId] = useState<string>(
    group?.routeId ?? MOCK_ROUTES[0].id
  );
  const [category, setCategory] = useState<string>(group?.topic ?? 'Caminhadas');
  const [coverKey, setCoverKey] = useState<MockImageKey>('sunset');
  const [coverUri, setCoverUri] = useState<string | undefined>(undefined);

  const [titleError, setTitleError] = useState('');
  const [dateError, setDateError] = useState('');
  const [placeError, setPlaceError] = useState('');

  if (!group) {
    return (
      <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
        <AppHeader variant="back" title="Criar evento" hideProfile />
        <View style={styles.emptyWrap}>
          <EmptyState
            title="Grupo não encontrado"
            subtitle="Seleciona ou cria um grupo na Comunidade para associar este evento."
          />
          <Button label="Voltar à Comunidade" onPress={() => router.back()} />
        </View>
      </SafeAreaView>
    );
  }

  const selectedRoute = MOCK_ROUTES.find((r) => r.id === selectedRouteId) ?? MOCK_ROUTES[0];
  const previewSource = coverUri ? { uri: coverUri } : MOCK_IMAGES[coverKey];

  const handlePickCover = async () => {
    try {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showToast('Escolhe uma das fotografias de Aveiro abaixo');
        return;
      }
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.75,
      });
      if (!res.canceled && res.assets[0]?.uri) {
        setCoverUri(res.assets[0].uri);
      }
    } catch {
      showToast('Escolhe uma das fotografias de Aveiro abaixo');
    }
  };

  const handlePublish = () => {
    let valid = true;
    if (!title.trim()) {
      setTitleError('Indica o título do evento.');
      valid = false;
    }
    if (!dateLabel.trim()) {
      setDateError('Indica a data e hora do evento.');
      valid = false;
    }
    if (!place.trim()) {
      setPlaceError('Indica o local de encontro.');
      valid = false;
    }
    if (!valid) return;

    const created = createCommunityEvent({
      groupId: group.id,
      groupName: group.name,
      title,
      dateLabel,
      place,
      routeId: selectedRoute.id,
      category,
      coverKey,
      coverUri,
      distanceNote: `${selectedRoute.distanceKm.toFixed(1).replace('.', ',')} km`,
      description,
    });

    router.replace({ pathname: '/community/event/[id]', params: { id: created.id } });
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Criar evento" hideProfile />

      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.groupBanner}>
          <Text style={styles.groupBannerLabel}>GRUPO ORGANIZADOR</Text>
          <Text style={styles.groupBannerName}>{group.name}</Text>
        </View>

        {/* Cover Photo */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Foto de capa do evento</Text>
          <View style={styles.coverPreviewWrap}>
            <Image source={previewSource} style={styles.coverPreview} contentFit="cover" />
          </View>
          <Button
            label="Escolher foto da galeria"
            variant="outline"
            size="sm"
            icon={<ImageIcon size={16} color={COLORS.primary} />}
            onPress={handlePickCover}
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.coverStrip}>
            {COVER_OPTIONS.map((opt) => {
              const selected = !coverUri && coverKey === opt.key;
              return (
                <Pressable
                  key={opt.key}
                  onPress={() => {
                    setCoverUri(undefined);
                    setCoverKey(opt.key);
                  }}
                  style={[styles.coverOption, selected && styles.coverOptionActive]}>
                  <Image
                    source={MOCK_IMAGES[opt.key]}
                    style={styles.coverOptionImg}
                    contentFit="cover"
                  />
                  <Text style={styles.coverOptionLabel} numberOfLines={1}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>

        <TextInputField
          label="Título do evento"
          placeholder="Ex.: Caminhada matinal pelos passadiços"
          value={title}
          onChangeText={(text) => {
            setTitle(text);
            if (titleError) setTitleError('');
          }}
          error={titleError}
        />

        <View style={styles.section}>
          <TextInputField
            label="Data e hora"
            placeholder="Sáb · 09:30"
            value={dateLabel}
            onChangeText={(text) => {
              setDateLabel(text);
              if (dateError) setDateError('');
            }}
            error={dateError}
          />
          <View style={styles.chipsWrap}>
            {QUICK_DATES.map((preset) => (
              <Chip
                key={preset}
                label={preset}
                active={dateLabel === preset}
                onPress={() => {
                  setDateLabel(preset);
                  if (dateError) setDateError('');
                }}
              />
            ))}
          </View>
        </View>

        <TextInputField
          label="Local de encontro"
          placeholder="Ex.: Cais da Fonte Nova"
          value={place}
          onChangeText={(text) => {
            setPlace(text);
            if (placeError) setPlaceError('');
          }}
          error={placeError}
        />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Percurso associado</Text>
          <View style={styles.routesList}>
            {MOCK_ROUTES.map((route) => {
              const selected = route.id === selectedRouteId;
              return (
                <Pressable
                  key={route.id}
                  onPress={() => setSelectedRouteId(route.id)}
                  style={[styles.routeCard, selected && styles.routeCardActive]}>
                  <View style={[styles.routeIcon, selected && styles.routeIconActive]}>
                    <RouteIcon
                      size={16}
                      color={selected ? COLORS.surface : COLORS.primary}
                    />
                  </View>
                  <View style={styles.routeTexts}>
                    <Text style={styles.routeTitle} numberOfLines={1}>
                      {route.title}
                    </Text>
                    <Text style={styles.routeMeta}>
                      {route.distanceKm.toFixed(1).replace('.', ',')} km · {route.difficulty} ·{' '}
                      {route.type}
                    </Text>
                  </View>
                  {selected ? <Check size={18} color={COLORS.primary} /> : null}
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Categoria</Text>
          <View style={styles.chipsWrap}>
            {EVENT_CATEGORIES.map((cat) => (
              <Chip
                key={cat}
                label={cat}
                active={category === cat}
                onPress={() => setCategory(cat)}
              />
            ))}
          </View>
        </View>

        <TextInputField
          label="Descrição (opcional)"
          placeholder="Detalhes sobre o ritmo, o que levar ou paragens previstas..."
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <Button label="Publicar evento" size="lg" onPress={handlePublish} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  emptyWrap: { flex: 1, padding: SPACING.md, justifyContent: 'center', gap: SPACING.md },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  groupBanner: {
    backgroundColor: COLORS.tintGreen,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    gap: 2,
  },
  groupBannerLabel: {
    fontFamily: FONTS.heading,
    fontSize: 10,
    letterSpacing: 0.5,
    color: COLORS.textMuted,
  },
  groupBannerName: { fontFamily: FONTS.heading, fontSize: 15, color: COLORS.primary },
  section: { gap: 8 },
  sectionTitle: { fontFamily: FONTS.subheading, fontSize: 13, color: COLORS.text },
  coverPreviewWrap: {
    height: 170,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.tintGreen,
  },
  coverPreview: { width: '100%', height: '100%' },
  coverStrip: { gap: 8, paddingVertical: 2 },
  coverOption: {
    width: 82,
    borderRadius: RADIUS.sm,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
  },
  coverOptionActive: { borderColor: COLORS.primary },
  coverOptionImg: { width: '100%', height: 50, backgroundColor: COLORS.tintGreen },
  coverOptionLabel: {
    fontFamily: FONTS.subheading,
    fontSize: 10,
    color: COLORS.primary,
    paddingHorizontal: 4,
    paddingVertical: 4,
    textAlign: 'center',
  },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  routesList: { gap: 8 },
  routeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
  },
  routeCardActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.tintSoft,
  },
  routeIcon: {
    width: 34,
    height: 34,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.tintSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  routeIconActive: { backgroundColor: COLORS.primary },
  routeTexts: { flex: 1, gap: 2 },
  routeTitle: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.primary },
  routeMeta: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
});
