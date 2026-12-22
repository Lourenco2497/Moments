import * as Clipboard from 'expo-clipboard';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Calendar, CalendarPlus, Copy, Globe, Lock, Route, Users } from 'lucide-react-native';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { ModalDialog } from '@/components/ui/ModalDialog';
import { TextInputField } from '@/components/ui/TextInputField';
import { MOCK_EVENTS } from '@/mocks/data';
import { MOCK_IMAGES, MockImageKey } from '@/mocks/images';
import { communityService } from '@/services/communityService';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { CommunityGroup } from '@/types/models';

export default function GroupDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const [fetchedGroup, setFetchedGroup] = useState<CommunityGroup | null>(null);
  const [codeModalVisible, setCodeModalVisible] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [codeError, setCodeError] = useState('');

  const customGroups = useAppStore((s) => s.customGroups);
  const customEvents = useAppStore((s) => s.customEvents);
  const joinedGroupIds = useAppStore((s) => s.joinedGroupIds);
  const toggleJoinGroup = useAppStore((s) => s.toggleJoinGroup);
  const joinPrivateGroup = useAppStore((s) => s.joinPrivateGroup);
  const showToast = useAppStore((s) => s.showToast);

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

  const groupEvents = useMemo(() => {
    if (!group) return [];
    return [...customEvents, ...MOCK_EVENTS].filter((e) => e.groupId === group.id);
  }, [customEvents, group]);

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
  const isPrivate = group.privacy === 'private';
  const membersDisplay = group.isUserCreated
    ? joined
      ? group.membersCount
      : Math.max(0, group.membersCount - 1)
    : group.membersCount + (joined ? 1 : 0);

  const handleCopyCode = async () => {
    if (!group.inviteCode) return;
    await Clipboard.setStringAsync(group.inviteCode);
    showToast('Código de convite copiado');
  };

  const handleJoinPress = () => {
    if (!joined && isPrivate) {
      setCodeInput('');
      setCodeError('');
      setCodeModalVisible(true);
      return;
    }
    toggleJoinGroup(group.id);
  };

  const handleConfirmCode = () => {
    const res = joinPrivateGroup(group.id, codeInput);
    if (!res.ok) {
      setCodeError(res.error ?? 'Código inválido.');
      return;
    }
    setCodeModalVisible(false);
    setCodeInput('');
    setCodeError('');
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <AppHeader variant="back" title={group.name} hideProfile />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.pillsRow}>
          <View style={styles.pill}>
            <Users size={14} color={COLORS.primary} />
            <Text style={styles.pillText}>
              {group.topic} · {membersDisplay} {membersDisplay === 1 ? 'membro' : 'membros'}
            </Text>
          </View>
          <View style={[styles.privacyBadge, isPrivate && styles.privacyBadgePrivate]}>
            {isPrivate ? (
              <Lock size={12} color={COLORS.neutral} />
            ) : (
              <Globe size={12} color={COLORS.primary} />
            )}
            <Text style={[styles.privacyText, isPrivate && styles.privacyTextPrivate]}>
              {isPrivate ? 'Privado' : 'Público'}
            </Text>
          </View>
        </View>

        <Text style={styles.title}>{group.name}</Text>

        <View style={styles.card}>
          <Text style={styles.heading}>Sobre o grupo</Text>
          <Text style={styles.body}>{group.description}</Text>
        </View>

        {isPrivate && group.inviteCode && (joined || group.isUserCreated) ? (
          <View style={styles.codeCard}>
            <View style={styles.codeHeader}>
              <Lock size={15} color={COLORS.neutral} />
              <Text style={styles.codeTitle}>Código especial de convite</Text>
            </View>
            <View style={styles.codeRow}>
              <Text style={styles.codeValue}>{group.inviteCode}</Text>
              <Pressable onPress={handleCopyCode} style={styles.copyBtn}>
                <Copy size={14} color={COLORS.primary} />
                <Text style={styles.copyText}>Copiar código</Text>
              </Pressable>
            </View>
            <Text style={styles.codeHint}>
              Partilha este código para convidar membros. Podes sair do grupo para testar a entrada
              com código.
            </Text>
          </View>
        ) : null}

        <View style={styles.actions}>
          {joined ? (
            <Button
              label="Criar evento do grupo"
              size="lg"
              icon={<CalendarPlus size={18} color={COLORS.surface} />}
              onPress={() =>
                router.push({
                  pathname: '/community/create-event',
                  params: { groupId: group.id },
                })
              }
            />
          ) : null}
          <Button
            label={
              joined
                ? 'Já participas · Sair do grupo'
                : isPrivate
                  ? 'Aderir com código especial'
                  : 'Aderir ao grupo'
            }
            variant={joined ? 'outline' : 'primary'}
            size="lg"
            onPress={handleJoinPress}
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

        <View style={styles.eventsSection}>
          <Text style={styles.heading}>Eventos deste grupo ({groupEvents.length})</Text>
          {groupEvents.length === 0 ? (
            <Text style={styles.emptyEventsText}>
              Ainda não existem eventos criados para este grupo.
            </Text>
          ) : (
            groupEvents.map((evt) => {
              const coverSource = evt.coverUri
                ? typeof evt.coverUri === 'number'
                  ? evt.coverUri
                  : { uri: evt.coverUri }
                : evt.coverKey
                  ? MOCK_IMAGES[evt.coverKey as MockImageKey]
                  : MOCK_IMAGES.sunset;
              return (
                <Pressable
                  key={evt.id}
                  onPress={() =>
                    router.push({ pathname: '/community/event/[id]', params: { id: evt.id } })
                  }
                  style={styles.eventRow}>
                  <Image source={coverSource} style={styles.eventThumb} contentFit="cover" />
                  <View style={styles.eventTexts}>
                    <Text style={styles.eventTitle} numberOfLines={1}>
                      {evt.title}
                    </Text>
                    <View style={styles.eventMetaRow}>
                      <Calendar size={12} color={COLORS.textMuted} />
                      <Text style={styles.eventMeta} numberOfLines={1}>
                        {evt.dateLabel} · {evt.place}
                      </Text>
                    </View>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>
      </ScrollView>

      <ModalDialog
        visible={codeModalVisible}
        title="Entrar em grupo privado"
        onClose={() => {
          setCodeModalVisible(false);
          setCodeInput('');
          setCodeError('');
        }}>
        <Text style={styles.body}>
          Introduz o código especial para aderir a «{group.name}».
        </Text>
        <TextInputField
          label="Código especial"
          placeholder="Ex.: RIA-1234"
          autoCapitalize="characters"
          value={codeInput}
          onChangeText={(text) => {
            setCodeInput(text.toUpperCase());
            if (codeError) setCodeError('');
          }}
          error={codeError}
        />
        <Button label="Confirmar adesão" onPress={handleConfirmCode} />
      </ModalDialog>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.md, gap: SPACING.md, paddingBottom: SPACING.xl },
  pillsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.tintGreen,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  pillText: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.primary },
  privacyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.tintSoft,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  privacyBadgePrivate: {
    backgroundColor: '#FFF5E0',
    borderColor: COLORS.accent,
  },
  privacyText: { fontFamily: FONTS.heading, fontSize: 11, color: COLORS.primary },
  privacyTextPrivate: { color: COLORS.neutral },
  title: { fontFamily: FONTS.heading, fontSize: 24, color: COLORS.primary },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.md,
    gap: 6,
  },
  codeCard: {
    backgroundColor: '#FFF9EC',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.accent,
    padding: SPACING.md,
    gap: 8,
  },
  codeHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  codeTitle: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.neutral },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  codeValue: {
    fontFamily: FONTS.heading,
    fontSize: 20,
    letterSpacing: 1.5,
    color: COLORS.primary,
  },
  copyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  copyText: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.primary },
  codeHint: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted, lineHeight: 17 },
  heading: { fontFamily: FONTS.heading, fontSize: 16, color: COLORS.primary },
  body: { fontFamily: FONTS.regular, fontSize: 14, color: COLORS.text, lineHeight: 21 },
  actions: { gap: 10 },
  eventsSection: { gap: 10, marginTop: SPACING.xs },
  emptyEventsText: { fontFamily: FONTS.regular, fontSize: 13, color: COLORS.textMuted },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
  },
  eventThumb: {
    width: 64,
    height: 54,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.tintGreen,
  },
  eventTexts: { flex: 1, gap: 3 },
  eventTitle: { fontFamily: FONTS.heading, fontSize: 14, color: COLORS.primary },
  eventMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  eventMeta: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted, flex: 1 },
});
