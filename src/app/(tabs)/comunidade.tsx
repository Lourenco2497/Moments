import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  Bike,
  Bird,
  CalendarPlus,
  ChevronRight,
  Footprints,
  Globe,
  Lock,
  MapPin,
  RefreshCw,
  Search,
  Users,
  X,
} from 'lucide-react-native';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppHeader } from '@/components/ui/AppHeader';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { ModalDialog } from '@/components/ui/ModalDialog';
import { TextInputField } from '@/components/ui/TextInputField';
import { MOCK_CHALLENGES, MOCK_EVENTS, MOCK_GROUPS } from '@/mocks/data';
import { MOCK_IMAGES, MockImageKey } from '@/mocks/images';
import { useAppStore } from '@/store/useAppStore';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { CommunityGroup } from '@/types/models';

const FILTER_ROW_1 = ['Todos', 'Caminhadas', 'Ciclismo'] as const;
const FILTER_ROW_2 = ['Corrida em trilho', 'Bem-estar e ioga', 'Desafios eco'] as const;
const GROUP_TOPICS = ['Caminhadas', 'Ciclismo', 'Corrida em trilho', 'Desafios eco'] as const;
const PARTICIPANT_AVATARS = [MOCK_IMAGES.bicicleta, MOCK_IMAGES.costaNova, MOCK_IMAGES.passadicos];

function formatPtNumber(value: number): string {
  return value.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function generateInviteCode(): string {
  return `RIA-${Math.floor(1000 + Math.random() * 9000)}`;
}

function renderGroupIcon(iconKey?: CommunityGroup['iconKey']) {
  if (iconKey === 'bike') return <Bike size={20} color={COLORS.primary} />;
  if (iconKey === 'bird') return <Bird size={20} color={COLORS.primary} />;
  if (iconKey === 'trail') return <Footprints size={20} color={COLORS.primary} />;
  return <Users size={20} color={COLORS.primary} />;
}

export default function ComunidadeScreen() {
  const router = useRouter();
  const challenge = MOCK_CHALLENGES[0];

  const joinedGroupIds = useAppStore((s) => s.joinedGroupIds);
  const customGroups = useAppStore((s) => s.customGroups);
  const customEvents = useAppStore((s) => s.customEvents);
  const rsvpEventIds = useAppStore((s) => s.rsvpEventIds);
  const joinedChallengeIds = useAppStore((s) => s.joinedChallengeIds);
  const toggleJoinGroup = useAppStore((s) => s.toggleJoinGroup);
  const createCommunityGroup = useAppStore((s) => s.createCommunityGroup);
  const joinPrivateGroup = useAppStore((s) => s.joinPrivateGroup);
  const toggleRsvpEvent = useAppStore((s) => s.toggleRsvpEvent);
  const toggleJoinChallenge = useAppStore((s) => s.toggleJoinChallenge);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('Todos');
  const [createGroupVisible, setCreateGroupVisible] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [groupTopic, setGroupTopic] = useState<string>('Caminhadas');
  const [groupPrivacy, setGroupPrivacy] = useState<'public' | 'private'>('public');
  const [groupInviteCode, setGroupInviteCode] = useState(generateInviteCode);
  const [groupNameError, setGroupNameError] = useState('');
  const [groupCodeError, setGroupCodeError] = useState('');

  const [privateJoinTarget, setPrivateJoinTarget] = useState<CommunityGroup | null>(null);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [joinCodeError, setJoinCodeError] = useState('');

  const allGroups = useMemo(() => [...customGroups, ...MOCK_GROUPS], [customGroups]);
  const allEvents = useMemo(() => [...customEvents, ...MOCK_EVENTS], [customEvents]);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredEvents = useMemo(() => {
    return allEvents.filter((evt) => {
      const matchesCategory =
        selectedFilter === 'Todos' || evt.category === selectedFilter;
      const matchesQuery =
        !normalizedQuery ||
        evt.title.toLowerCase().includes(normalizedQuery) ||
        evt.place.toLowerCase().includes(normalizedQuery) ||
        evt.organizer.toLowerCase().includes(normalizedQuery) ||
        evt.category.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [allEvents, selectedFilter, normalizedQuery]);

  const filteredGroups = useMemo(() => {
    return allGroups.filter((grp) => {
      const groupCategory = grp.filterCategory ?? grp.topic;
      const matchesCategory =
        selectedFilter === 'Todos' ||
        groupCategory === selectedFilter ||
        grp.topic === selectedFilter;
      const matchesQuery =
        !normalizedQuery ||
        grp.name.toLowerCase().includes(normalizedQuery) ||
        (grp.subtitle ?? '').toLowerCase().includes(normalizedQuery) ||
        grp.description.toLowerCase().includes(normalizedQuery) ||
        grp.topic.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [allGroups, selectedFilter, normalizedQuery]);

  const challengeActive = joinedChallengeIds.includes(challenge.id);
  const pct = Math.min(100, Math.round((challenge.progressKm / challenge.goalKm) * 100));
  const extraChallengePeople = Math.max(0, challenge.participantsCount - 3) + (challengeActive ? 1 : 0);

  const handleCreateGroup = () => {
    if (!groupName.trim()) {
      setGroupNameError('Indica o nome do grupo.');
      return;
    }
    if (groupPrivacy === 'private' && groupInviteCode.trim().length < 4) {
      setGroupCodeError('O código especial deve ter pelo menos 4 caracteres.');
      return;
    }
    const created = createCommunityGroup({
      name: groupName,
      description: groupDescription,
      topic: groupTopic,
      privacy: groupPrivacy,
      inviteCode: groupPrivacy === 'private' ? groupInviteCode : undefined,
    });
    setGroupName('');
    setGroupDescription('');
    setGroupTopic('Caminhadas');
    setGroupPrivacy('public');
    setGroupInviteCode(generateInviteCode());
    setGroupNameError('');
    setGroupCodeError('');
    setCreateGroupVisible(false);
    router.push({ pathname: '/community/group/[id]', params: { id: created.id } });
  };

  const handleConfirmJoinPrivate = () => {
    if (!privateJoinTarget) return;
    const res = joinPrivateGroup(privateJoinTarget.id, joinCodeInput);
    if (!res.ok) {
      setJoinCodeError(res.error ?? 'Código inválido.');
      return;
    }
    setPrivateJoinTarget(null);
    setJoinCodeInput('');
    setJoinCodeError('');
  };

  return (
    <View style={styles.screen}>
      <AppHeader variant="brand" />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {/* Heading + Location + Active People Pill */}
        <View style={styles.topHeader}>
          <View style={styles.topHeaderLeft}>
            <Text style={styles.pageTitle}>Comunidade</Text>
            <View style={styles.locationRow}>
              <MapPin size={15} color={COLORS.primary} />
              <Text style={styles.locationText}>Aveiro e Ria</Text>
            </View>
          </View>
          <View style={styles.activePill}>
            <Text style={styles.activePillText}>342 pessoas ativas</Text>
          </View>
        </View>

        {/* Inline Search */}
        <View style={styles.searchBar}>
          <Search size={18} color={COLORS.primary} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Pesquisar eventos, grupos ou percursos"
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchInput}
            returnKeyType="search"
          />
          {searchQuery ? (
            <Pressable
              onPress={() => setSearchQuery('')}
              style={styles.clearBtn}
              accessibilityLabel="Limpar pesquisa">
              <X size={15} color={COLORS.textMuted} />
            </Pressable>
          ) : null}
        </View>

        {/* Two-row Category Filters */}
        <View style={styles.filtersBlock}>
          <View style={styles.filterRow}>
            {FILTER_ROW_1.map((label) => {
              const active = selectedFilter === label;
              return (
                <Pressable
                  key={label}
                  onPress={() => setSelectedFilter(label)}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}>
                  <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.filterRow}>
            {FILTER_ROW_2.map((label) => {
              const active = selectedFilter === label;
              return (
                <Pressable
                  key={label}
                  onPress={() => setSelectedFilter(label)}
                  style={[styles.filterChip, active && styles.filterChipActive]}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}>
                  <Text style={[styles.filterChipText, active && styles.filterChipTextActive]}>
                    {label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Monthly Challenge Card */}
        <Pressable
          onPress={() =>
            router.push({
              pathname: '/community/challenge/[id]',
              params: { id: challenge.id },
            })
          }
          style={styles.challengeCard}>
          <View style={styles.challengeTopRow}>
            <View style={styles.challengeBadge}>
              <Text style={styles.challengeBadgeText}>DESAFIO DO MÊS</Text>
            </View>
            <Text style={styles.challengeDays}>Faltam {challenge.daysLeft} dias</Text>
          </View>

          <Text style={styles.challengeTitle}>{challenge.title}</Text>
          <Text style={styles.challengeDesc}>{challenge.description}</Text>

          <View style={styles.progressSection}>
            <View style={styles.progressLabelRow}>
              <Text style={styles.progressMain}>
                {formatPtNumber(challenge.progressKm)} de {formatPtNumber(challenge.goalKm)} km
              </Text>
              <Text style={styles.progressPct}>{pct}% da meta</Text>
            </View>
            <View style={styles.progressTrack}>
              <View style={[styles.progressFill, { width: `${pct}%` }]} />
            </View>
          </View>

          <View style={styles.challengeFooter}>
            <View style={styles.avatarsWrap}>
              <View style={styles.avatarStack}>
                {PARTICIPANT_AVATARS.map((img, idx) => (
                  <Image
                    key={idx}
                    source={img}
                    style={[styles.stackedAvatar, idx > 0 && styles.stackedAvatarOverlap]}
                    contentFit="cover"
                  />
                ))}
              </View>
              <Text style={styles.peopleCount}>+{extraChallengePeople} pessoas</Text>
            </View>

            <Pressable
              onPress={(e) => {
                e.stopPropagation();
                toggleJoinChallenge(challenge.id);
              }}
              style={[styles.challengeBtn, challengeActive && styles.challengeBtnActive]}>
              <Text style={styles.challengeBtnText}>
                {challengeActive ? 'A participar' : 'Participar no desafio'}
              </Text>
            </Pressable>
          </View>
        </Pressable>

        {/* Upcoming Events Section */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Próximos eventos</Text>
              <Pressable
                onPress={() => router.push('/(tabs)/explorar')}
                style={styles.sectionAction}>
                <Text style={styles.sectionActionText}>Ver mapa</Text>
                <ChevronRight size={14} color={COLORS.primary} />
              </Pressable>
            </View>
            <Text style={styles.sectionSubtitle}>
              Passeios e atividades com guias verificados de Aveiro.
            </Text>
          </View>

          {filteredEvents.length === 0 ? (
            <EmptyState
              title="Sem eventos para este filtro"
              subtitle="Experimenta limpar a pesquisa ou selecionar «Todos»."
            />
          ) : (
            filteredEvents.map((evt) => {
              const going = rsvpEventIds.includes(evt.id);
              const count = evt.isUserCreated
                ? going
                  ? evt.participantsCount
                  : Math.max(0, evt.participantsCount - 1)
                : evt.participantsCount + (going ? 1 : 0);
              const coverSource = evt.coverUri
                ? typeof evt.coverUri === 'number'
                  ? evt.coverUri
                  : { uri: evt.coverUri }
                : evt.coverKey
                  ? MOCK_IMAGES[evt.coverKey as MockImageKey]
                  : undefined;

              return (
                <Pressable
                  key={evt.id}
                  onPress={() =>
                    router.push({ pathname: '/community/event/[id]', params: { id: evt.id } })
                  }
                  style={styles.eventCard}>
                  {coverSource ? (
                    <View style={styles.eventImageWrap}>
                      <Image source={coverSource} style={styles.eventImage} contentFit="cover" />
                      {evt.badgeLabel ? (
                        <View style={styles.eventDateBadge}>
                          <Text style={styles.eventBadgeText}>{evt.badgeLabel}</Text>
                        </View>
                      ) : null}
                      <View style={styles.eventCountBadge}>
                        <Text style={styles.eventBadgeText}>
                          {count} {evt.attendeeUnit ?? 'inscritos'}
                        </Text>
                      </View>
                    </View>
                  ) : null}

                  <Text style={coverSource ? styles.eventMeta : styles.eventMetaHighlight}>
                    {evt.dateLabel}
                    {evt.distanceNote ? ` · ${evt.distanceNote}` : ''}
                  </Text>
                  <Text style={styles.eventTitle}>{evt.title}</Text>

                  <View style={styles.eventPlaceRow}>
                    <MapPin size={15} color={COLORS.textMuted} />
                    <Text style={styles.eventPlaceText} numberOfLines={1}>
                      {evt.place}
                    </Text>
                  </View>

                  <View style={styles.eventFooter}>
                    <View style={styles.organizerWrap}>
                      {evt.organizerInitials ? (
                        <View style={styles.orgInitialsCircle}>
                          <Text style={styles.orgInitialsText}>{evt.organizerInitials}</Text>
                        </View>
                      ) : (
                        <Image
                          source={MOCK_IMAGES.costaNova}
                          style={styles.orgAvatar}
                          contentFit="cover"
                        />
                      )}
                      <View style={styles.orgTexts}>
                        <Text style={styles.orgName} numberOfLines={1}>
                          {evt.organizer}
                        </Text>
                        <Text style={styles.orgRole} numberOfLines={1}>
                          {evt.organizerRole ?? 'Grupo da comunidade'}
                        </Text>
                      </View>
                    </View>

                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        toggleRsvpEvent(evt.id);
                      }}
                      style={[styles.eventBtn, going && styles.eventBtnActive]}>
                      <Text style={styles.eventBtnText}>
                        {going ? 'Confirmado' : 'Participar'}
                      </Text>
                    </Pressable>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>

        {/* Local Groups Section */}
        <View style={styles.sectionBlock}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleRow}>
              <Text style={styles.sectionTitle}>Grupos locais</Text>
              <Text style={styles.membershipCount}>
                {joinedGroupIds.length}{' '}
                {joinedGroupIds.length === 1 ? 'adesão' : 'adesões'}
              </Text>
            </View>
            <Text style={styles.sectionSubtitle}>
              Encontra pessoas que partilham os teus interesses.
            </Text>
          </View>

          {filteredGroups.length === 0 ? (
            <EmptyState
              title="Sem grupos encontrados"
              subtitle="Cria um grupo de teste abaixo ou altera os filtros de pesquisa."
            />
          ) : (
            filteredGroups.map((grp) => {
              const joined = joinedGroupIds.includes(grp.id);
              const memberCount = grp.isUserCreated
                ? joined
                  ? grp.membersCount
                  : Math.max(0, grp.membersCount - 1)
                : grp.membersCount + (joined ? 1 : 0);

              return (
                <Pressable
                  key={grp.id}
                  onPress={() =>
                    router.push({ pathname: '/community/group/[id]', params: { id: grp.id } })
                  }
                  style={styles.groupCard}>
                  <View style={styles.groupTopRow}>
                    <View style={styles.groupIconCircle}>
                      {renderGroupIcon(grp.iconKey)}
                    </View>
                    <View style={styles.groupTexts}>
                      <View style={styles.groupTitleRow}>
                        <Text style={styles.groupTitle} numberOfLines={2}>
                          {grp.name}
                        </Text>
                        {grp.privacy === 'private' ? (
                          <View style={styles.privateBadge}>
                            <Lock size={10} color={COLORS.neutral} />
                            <Text style={styles.privateBadgeText}>Privado</Text>
                          </View>
                        ) : null}
                        {grp.isUserCreated ? (
                          <View style={styles.testBadge}>
                            <Text style={styles.testBadgeText}>Teste</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={styles.groupSubtitle} numberOfLines={2}>
                        {grp.subtitle ?? grp.description}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.groupBottomRow}>
                    <View style={styles.groupBottomLeft}>
                      <Text style={styles.groupMembers}>
                        {formatPtNumber(memberCount)} {memberCount === 1 ? 'membro' : 'membros'}
                      </Text>
                      {grp.isUserCreated && joined ? (
                        <Pressable
                          onPress={(e) => {
                            e.stopPropagation();
                            router.push({
                              pathname: '/community/create-event',
                              params: { groupId: grp.id },
                            });
                          }}
                          style={styles.createEventLink}>
                          <CalendarPlus size={13} color={COLORS.primary} />
                          <Text style={styles.createEventLinkText}>Criar evento</Text>
                        </Pressable>
                      ) : null}
                    </View>
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                        if (!joined && grp.privacy === 'private') {
                          setJoinCodeInput('');
                          setJoinCodeError('');
                          setPrivateJoinTarget(grp);
                          return;
                        }
                        toggleJoinGroup(grp.id);
                      }}
                      style={[styles.groupBtn, joined && styles.groupBtnActive]}>
                      <Text style={styles.groupBtnText}>
                        {joined ? 'Já participas' : 'Aderir'}
                      </Text>
                    </Pressable>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>

        {/* Bottom CTA Card: Organize a group walk / Create group */}
        <View style={styles.organizeCard}>
          <Text style={styles.organizeTitle}>Organizar um passeio de grupo</Text>
          <Text style={styles.organizeDesc}>
            Convida amigos e vizinhos para uma volta de bicicleta, uma caminhada ou uma pausa para
            café.
          </Text>
          <Pressable
            onPress={() => setCreateGroupVisible(true)}
            style={styles.organizeBtn}>
            <Text style={styles.organizeBtnText}>Criar grupo</Text>
          </Pressable>
        </View>
      </ScrollView>

      {/* Create Test Group Modal (Figma 544:901) */}
      <ModalDialog
        visible={createGroupVisible}
        title="Criar grupo"
        onClose={() => {
          setCreateGroupVisible(false);
          setGroupNameError('');
          setGroupCodeError('');
        }}>
        <Text style={styles.modalSubtitle}>Preenche uma proposta de grupo.</Text>
        <TextInputField
          label="Nome"
          placeholder="Passeios pela Ria"
          value={groupName}
          onChangeText={(text) => {
            setGroupName(text);
            if (groupNameError) setGroupNameError('');
          }}
          error={groupNameError}
        />
        <TextInputField
          label="Descrição"
          placeholder="Descobrir a região em boa companhia."
          value={groupDescription}
          onChangeText={setGroupDescription}
          multiline
        />
        <View style={styles.topicSection}>
          <Text style={styles.topicLabel}>Privacidade do grupo</Text>
          <View style={styles.privacyRow}>
            <Pressable
              onPress={() => {
                setGroupPrivacy('public');
                setGroupCodeError('');
              }}
              style={[
                styles.privacyOption,
                groupPrivacy === 'public' && styles.privacyOptionActive,
              ]}>
              <Globe
                size={15}
                color={groupPrivacy === 'public' ? COLORS.surface : COLORS.primary}
              />
              <Text
                style={[
                  styles.privacyOptionText,
                  groupPrivacy === 'public' && styles.privacyOptionTextActive,
                ]}>
                Público
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setGroupPrivacy('private')}
              style={[
                styles.privacyOption,
                groupPrivacy === 'private' && styles.privacyOptionActive,
              ]}>
              <Lock
                size={15}
                color={groupPrivacy === 'private' ? COLORS.surface : COLORS.primary}
              />
              <Text
                style={[
                  styles.privacyOptionText,
                  groupPrivacy === 'private' && styles.privacyOptionTextActive,
                ]}>
                Privado
              </Text>
            </Pressable>
          </View>
          <Text style={styles.privacyHint}>
            {groupPrivacy === 'public'
              ? 'Qualquer utilizador pode ver e aderir livremente.'
              : 'É necessário um código especial para aderir ao grupo.'}
          </Text>
        </View>

        {groupPrivacy === 'private' ? (
          <View style={styles.codeBox}>
            <TextInputField
              label="Código especial de convite"
              placeholder="RIA-1234"
              autoCapitalize="characters"
              value={groupInviteCode}
              onChangeText={(text) => {
                setGroupInviteCode(text.toUpperCase());
                if (groupCodeError) setGroupCodeError('');
              }}
              error={groupCodeError}
              helper="Partilha este código com quem queres convidar."
            />
            <Pressable
              onPress={() => {
                setGroupInviteCode(generateInviteCode());
                setGroupCodeError('');
              }}
              style={styles.regenBtn}>
              <RefreshCw size={13} color={COLORS.primary} />
              <Text style={styles.regenBtnText}>Gerar novo código</Text>
            </Pressable>
          </View>
        ) : null}

        <View style={styles.topicSection}>
          <Text style={styles.topicLabel}>Categoria</Text>
          <View style={styles.topicChips}>
            {GROUP_TOPICS.map((topic) => (
              <Chip
                key={topic}
                label={topic}
                active={groupTopic === topic}
                onPress={() => setGroupTopic(topic)}
              />
            ))}
          </View>
        </View>
        <Button label="Criar grupo" size="md" onPress={handleCreateGroup} />
      </ModalDialog>

      {/* Join Private Group Modal */}
      <ModalDialog
        visible={Boolean(privateJoinTarget)}
        title="Entrar em grupo privado"
        onClose={() => {
          setPrivateJoinTarget(null);
          setJoinCodeInput('');
          setJoinCodeError('');
        }}>
        <Text style={styles.modalSubtitle}>
          Introduz o código especial para aderir a «{privateJoinTarget?.name ?? ''}».
        </Text>
        <TextInputField
          label="Código especial"
          placeholder="Ex.: RIA-1234"
          autoCapitalize="characters"
          value={joinCodeInput}
          onChangeText={(text) => {
            setJoinCodeInput(text.toUpperCase());
            if (joinCodeError) setJoinCodeError('');
          }}
          error={joinCodeError}
        />
        <Button label="Confirmar adesão" size="md" onPress={handleConfirmJoinPrivate} />
      </ModalDialog>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.background },
  content: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: SPACING.xl, gap: 18 },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  topHeaderLeft: { flex: 1, gap: 2 },
  pageTitle: { fontFamily: FONTS.heading, fontSize: 26, color: COLORS.primary, lineHeight: 34 },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  locationText: { fontFamily: FONTS.subheading, fontSize: 14, color: COLORS.textMuted },
  activePill: {
    backgroundColor: COLORS.tintGreen,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
    marginTop: 4,
  },
  activePillText: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.primary },
  searchBar: {
    height: 48,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.body,
    fontSize: 13,
    color: COLORS.text,
    paddingVertical: 0,
  },
  clearBtn: {
    width: 28,
    height: 28,
    borderRadius: RADIUS.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filtersBlock: { gap: 8, marginTop: -4 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterChip: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterChipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterChipText: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.primary },
  filterChipTextActive: { color: COLORS.surface },
  challengeCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    padding: 14,
    gap: 12,
  },
  challengeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  challengeBadge: {
    backgroundColor: COLORS.lightGreen,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  challengeBadgeText: { fontFamily: FONTS.heading, fontSize: 11, color: COLORS.primary },
  challengeDays: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.surface },
  challengeTitle: {
    fontFamily: FONTS.heading,
    fontSize: 22,
    lineHeight: 29,
    color: COLORS.surface,
  },
  challengeDesc: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 19,
    color: 'rgba(255,255,255,0.92)',
  },
  progressSection: { gap: 8 },
  progressLabelRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 8,
  },
  progressMain: { fontFamily: FONTS.heading, fontSize: 17, color: COLORS.surface },
  progressPct: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.lightGreen },
  progressTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.25)',
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: COLORS.lightGreen, borderRadius: 4 },
  challengeFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  avatarsWrap: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  avatarStack: { flexDirection: 'row', alignItems: 'center' },
  stackedAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.surface,
    backgroundColor: COLORS.tintGreen,
  },
  stackedAvatarOverlap: { marginLeft: -7 },
  peopleCount: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.surface },
  challengeBtn: {
    height: 44,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  challengeBtnActive: {
    backgroundColor: COLORS.lightGreen,
  },
  challengeBtnText: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.primary },
  sectionBlock: { gap: 12 },
  sectionHeader: { gap: 3 },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  sectionTitle: { fontFamily: FONTS.heading, fontSize: 21, color: COLORS.primary },
  sectionSubtitle: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.textMuted },
  sectionAction: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  sectionActionText: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.primary },
  membershipCount: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.primary },
  eventCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 8,
  },
  eventImageWrap: {
    height: 158,
    borderRadius: 8,
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: COLORS.tintGreen,
  },
  eventImage: { width: '100%', height: '100%' },
  eventDateBadge: {
    position: 'absolute',
    top: 9,
    left: 9,
    backgroundColor: COLORS.tintGreen,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  eventCountBadge: {
    position: 'absolute',
    top: 9,
    right: 9,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADIUS.sm,
  },
  eventBadgeText: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.primary },
  eventMeta: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.textMuted },
  eventMetaHighlight: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.primary },
  eventTitle: { fontFamily: FONTS.heading, fontSize: 17, color: COLORS.primary, lineHeight: 23 },
  eventPlaceRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eventPlaceText: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.textMuted, flex: 1 },
  eventFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 2,
  },
  organizerWrap: { flexDirection: 'row', alignItems: 'center', gap: 9, flex: 1 },
  orgAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.tintGreen,
  },
  orgInitialsCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.tintGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  orgInitialsText: { fontFamily: FONTS.heading, fontSize: 11, color: COLORS.primary },
  orgTexts: { flex: 1 },
  orgName: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.primary },
  orgRole: { fontFamily: FONTS.body, fontSize: 11, color: COLORS.textMuted },
  eventBtn: {
    height: 44,
    minWidth: 105,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eventBtnActive: {
    backgroundColor: COLORS.tintSoft,
    borderColor: COLORS.primary,
  },
  eventBtnText: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.primary },
  groupCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 12,
  },
  groupTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  groupIconCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.tintGreen,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupTexts: { flex: 1, gap: 2 },
  groupTitleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  groupTitle: {
    fontFamily: FONTS.heading,
    fontSize: 15,
    color: COLORS.primary,
    lineHeight: 21,
    flexShrink: 1,
  },
  privateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#FFF5E0',
    borderWidth: 1,
    borderColor: COLORS.accent,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  privateBadgeText: { fontFamily: FONTS.heading, fontSize: 10, color: COLORS.neutral },
  testBadge: {
    backgroundColor: COLORS.tintGreen,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.sm,
  },
  testBadgeText: { fontFamily: FONTS.heading, fontSize: 10, color: COLORS.primary },
  groupSubtitle: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.textMuted, lineHeight: 17 },
  groupBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  groupBottomLeft: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1, flexWrap: 'wrap' },
  createEventLink: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  createEventLinkText: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.primary },
  groupMembers: { fontFamily: FONTS.body, fontSize: 12, color: COLORS.textMuted },
  groupBtn: {
    height: 36,
    minWidth: 112,
    paddingHorizontal: 14,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  groupBtnActive: {
    backgroundColor: COLORS.tintSoft,
    borderWidth: 0,
  },
  groupBtnText: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.primary },
  organizeCard: {
    backgroundColor: COLORS.tintGreen,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    gap: 8,
  },
  organizeTitle: { fontFamily: FONTS.heading, fontSize: 18, color: COLORS.primary },
  organizeDesc: {
    fontFamily: FONTS.body,
    fontSize: 13,
    lineHeight: 19,
    color: COLORS.textMuted,
  },
  organizeBtn: {
    alignSelf: 'flex-start',
    height: 44,
    paddingHorizontal: 28,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  organizeBtnText: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.surface },
  modalSubtitle: { fontFamily: FONTS.body, fontSize: 13, color: COLORS.textMuted },
  topicSection: { gap: 6 },
  topicLabel: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.primary },
  topicChips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  privacyRow: { flexDirection: 'row', gap: 8 },
  privacyOption: {
    flex: 1,
    height: 42,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  privacyOptionActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  privacyOptionText: { fontFamily: FONTS.heading, fontSize: 13, color: COLORS.primary },
  privacyOptionTextActive: { color: COLORS.surface },
  privacyHint: { fontFamily: FONTS.regular, fontSize: 12, color: COLORS.textMuted },
  codeBox: { gap: 6 },
  regenBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start' },
  regenBtnText: { fontFamily: FONTS.heading, fontSize: 12, color: COLORS.primary },
});
