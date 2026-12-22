import { useLocalSearchParams, useRouter } from 'expo-router';
import { Route, Users } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { communityService } from '@/services/communityService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { CommunityGroup } from '@/types/models';

export default function GroupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [fetchedGroup, setFetchedGroup] = useState<CommunityGroup | null>(null);

  const customGroups = useAppStore((s) => s.customGroups);
  const joinedGroupIds = useAppStore((s) => s.joinedGroupIds);
  const toggleJoinGroup = useAppStore((s) => s.toggleJoinGroup);

  const customMatch = id ? customGroups.find((g) => g.id === id) ?? null : null;
  const group = customMatch ?? (fetchedGroup?.id === id ? fetchedGroup : null);

  useEffect(() => {
    if (!id || customMatch) return;
    let cancelled = false;
    communityService.getGroupById(id).then((found) => {
      if (!cancelled) setFetchedGroup(found ?? null);
    });
    return () => {
      cancelled = true;
    };
  }, [id, customMatch]);

  if (!group) {
    return (
      <SafeAreaView style={styles.screen} edges={['top']}>
        <AppHeader variant="back" title="Grupo" hideProfile />
        <View style={{ padding: SPACING.md }}>
          <EmptyState
            title="Grupo não encontrado"
            subtitle="Regressa ao separador Comunidade para explorar os grupos locais."
          />
        </View>
      </SafeAreaView>
    );
  }

  const joined = joinedGroupIds.includes(group.id);
  const membersDisplay = group.isUserCreated
    ? joined
      ? group.membersCount
      : Math.max(0, group.membersCount - 1)
    : group.membersCount + (joined ? 1 : 0);

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title={group.name} hideProfile />

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.pill}>
          <Users size={14} color={COLORS.primary} />
          <Text style={styles.pillText}>
            {group.topic} · {membersDisplay} {membersDisplay === 1 ? 'membro' : 'membros'}
          </Text>
        </View>

        <Text style={styles.title}>{group.name}</Text>

        <View style={styles.card}>
          <Text style={styles.heading}>Sobre o grupo</Text>
          <Text style={styles.body}>{group.description}</Text>
        </View>

        <View style={styles.actions}>
          <Button
            label={joined ? 'Já participas · Sair do grupo' : 'Aderir ao grupo'}
            variant={joined ? 'outline' : 'primary'}
            size="lg"
            onPress={() => toggleJoinGroup(group.id)}
          />
          {group.routeId ? (
            <Button
              label="Ver percurso associado"
              variant="subtle"
              icon={<Route size={16} color={COLORS.primary} />}
              onPress={() =>
                router.push({ pathname: '/route/[id]', params: { id: group.routeId! } })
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
    gap: 6,
  },
  heading: { fontFamily: FONTS.heading, fontSize: 16, color: COLORS.primary },
  body: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.text, lineHeight: 21 },
  actions: { gap: 10 },
});
