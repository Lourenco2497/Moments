import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, MapPin, Route, Users } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { MOCK_IMAGES, MockImageKey } from '@/mocks/images';
import { communityService } from '@/services/communityService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { CommunityEvent } from '@/types/models';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [fetchedEvent, setFetchedEvent] = useState<CommunityEvent | null>(null);

  const customEvents = useAppStore((s) => s.customEvents);
  const rsvpEventIds = useAppStore((s) => s.rsvpEventIds);
  const toggleRsvpEvent = useAppStore((s) => s.toggleRsvpEvent);

  const customMatch = id ? customEvents.find((e) => e.id === id) ?? null : null;
  const event = customMatch ?? (fetchedEvent?.id === id ? fetchedEvent : null);

  useEffect(() => {
    if (!id || customMatch) return;
    let cancelled = false;
    communityService.getEventById(id).then((found) => {
      if (!cancelled) setFetchedEvent(found ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, [id, customMatch]);

  if (!event) {
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <AppHeader variant="back" title="Evento" hideProfile />
        <View style={{ padding: SPACING.md }}>
          <EmptyState
            title="Evento não encontrado"
            subtitle="Regressa ao separador Comunidade para consultar os próximos encontros."
          />
        </View>
      </SafeAreaView>
    );
  }

  const going = rsvpEventIds.includes(event.id);
  const participantsDisplay = event.isUserCreated
    ? going
      ? event.participantsCount
      : Math.max(0, event.participantsCount - 1)
    : event.participantsCount + (going ? 1 : 0);

  const coverSource = event.coverUri
    ? typeof event.coverUri === 'number'
      ? event.coverUri
      : { uri: event.coverUri }
    : event.coverKey
      ? MOCK_IMAGES[event.coverKey as MockImageKey]
      : undefined;

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Detalhe do evento" hideProfile />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {coverSource ? (
          <Image source={coverSource} style={styles.cover} contentFit="cover" />
        ) : null}

        <View style={styles.pill}>
          <Calendar size={14} color={COLORS.primary} />
          <Text style={styles.pillText}>
            {event.category} · {event.dateLabel}
            {event.distanceNote ? ` · ${event.distanceNote}` : ''}
          </Text>
        </View>

        <Text style={styles.title}>{event.title}</Text>

        {event.description ? (
          <View style={styles.card}>
            <Text style={styles.heading}>Sobre o evento</Text>
            <Text style={styles.body}>{event.description}</Text>
          </View>
        ) : null}

        <View style={styles.card}>
          <View style={styles.metaRow}>
            <MapPin size={16} color={COLORS.primary} />
            <Text style={styles.metaText}>{event.place}</Text>
          </View>
          <View style={styles.metaRow}>
            <Users size={16} color={COLORS.primary} />
            <Text style={styles.metaText}>
              Organizado por {event.organizer} · {participantsDisplay}{' '}
              {participantsDisplay === 1 ? 'participante' : 'participantes'}
            </Text>
          </View>
        </View>

        <View style={styles.actions}>
          <Button
            label={going ? 'Presença confirmada · Cancelar' : 'Confirmar presença'}
            variant={going ? 'outline' : 'primary'}
            size="lg"
            onPress={() => toggleRsvpEvent(event.id)}
          />
          {event.routeId ? (
            <Button
              label="Ver percurso associado"
              variant="subtle"
              icon={<Route size={16} color={COLORS.primary} />}
              onPress={() =>
                router.push({ pathname: '/route/[id]', params: { id: event.routeId! } })
              }
            />
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  cover: {
    width: '100%',
    height: 195,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.tintGreen,
  },
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.tintGreen,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  pillText: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.primary },
  title: { fontFamily: FONTS.heading, fontSize: 24, color: COLORS.primary },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: 10,
  },
  heading: { fontFamily: FONTS.heading, fontSize: 15, color: COLORS.primary },
  body: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.text, lineHeight: 20 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metaText: { fontFamily: FONTS.body, fontSize: 14, color: COLORS.text, flex: 1 },
  actions: { gap: 10 },
});
