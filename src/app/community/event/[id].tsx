import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, MapPin, Route, Users } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { communityService } from '@/services/communityService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { CommunityEvent } from '@/types/models';

export default function EventDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [event, setEvent] = useState<CommunityEvent | null>(null);

  const rsvpEventIds = useAppStore((s) => s.rsvpEventIds);
  const toggleRsvpEvent = useAppStore((s) => s.toggleRsvpEvent);

  useEffect(() => {
    if (id) {
      communityService.getEventById(id).then((found) => setEvent(found ?? null));
    }
  }, [id]);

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

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title="Detalhe do evento" hideProfile />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.pill}>
          <Calendar size={14} color={COLORS.primary} />
          <Text style={styles.pillText}>
            {event.category} · {event.dateLabel}
          </Text>
        </View>

        <Text style={styles.title}>{event.title}</Text>

        <View style={styles.card}>
          <View style={styles.metaRow}>
            <MapPin size={16} color={COLORS.primary} />
            <Text style={styles.metaText}>{event.place}</Text>
          </View>
          <View style={styles.metaRow}>
            <Users size={16} color={COLORS.primary} />
            <Text style={styles.metaText}>
              Organizado por {event.organizer} · {event.participantsCount + (going ? 1 : 0)}{' '}
              participantes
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
  content: { padding: SPACING.md, gap: SPACING.md },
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
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metaText: { fontFamily: FONTS.body, fontSize: 14, color: COLORS.text, flex: 1 },
  actions: { gap: 10 },
});
