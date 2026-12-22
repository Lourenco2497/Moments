import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist, StateStorage } from 'zustand/middleware';
import {
  MOCK_COMMENTS,
  MOCK_GROUPS,
  MOCK_MOMENTS,
  MOCK_NOTIFICATIONS,
  MOCK_ROUTES,
  MOCK_USER,
} from '@/mocks/data';
import {
  AppNotification,
  CommunityEvent,
  CommunityGroup,
  CompletedWalk,
  DemoFlags,
  Moment,
  MomentComment,
  MomentMediaItem,
  PublishDraft,
  User,
  WalkSession,
} from '@/types/models';
import {
  appendMediaItems,
  isTinyDataUri,
  removeMediaItem,
  setPrimaryMediaItem,
} from '@/utils/momentMedia';

const memoryFallback = new Map<string, string>();
const isNodeTestEnv = typeof window === 'undefined';

const safeStorage: StateStorage = {
  getItem: async (name) => {
    if (isNodeTestEnv) return memoryFallback.get(name) ?? null;
    return AsyncStorage.getItem(name);
  },
  setItem: async (name, value) => {
    if (isNodeTestEnv) {
      memoryFallback.set(name, value);
      return;
    }
    await AsyncStorage.setItem(name, value);
  },
  removeItem: async (name) => {
    if (isNodeTestEnv) {
      memoryFallback.delete(name);
      return;
    }
    await AsyncStorage.removeItem(name);
  },
};

export interface AppState {
  currentUser: User | null;
  hasSeenWelcome: boolean;
  moments: Moment[];
  commentsByMomentId: Record<string, MomentComment[]>;
  savedRouteIds: string[];
  savedPlaceIds: string[];
  activeWalk: WalkSession | null;
  walkPausedForCapture: boolean;
  completedWalks: CompletedWalk[];
  joinedGroupIds: string[];
  customGroups: CommunityGroup[];
  customEvents: CommunityEvent[];
  rsvpEventIds: string[];
  joinedChallengeIds: string[];
  notifications: AppNotification[];
  notificationsEnabled: boolean;
  demoPasswordUpdatedAt: string | null;
  demoFlags: DemoFlags;
  publishDraft: PublishDraft | null;
  toastMessage: string | null;

  loginDemo: (user?: User) => void;
  logout: () => void;
  updateProfile: (
    patch: Partial<Pick<User, 'name' | 'handle' | 'location' | 'bio' | 'interests' | 'avatarUri'>>
  ) => void;
  changeDemoPassword: (newPassword: string) => { ok: boolean; error?: string };
  setNotificationsEnabled: (enabled: boolean) => void;
  markAllNotificationsRead: () => void;

  toggleSaveRoute: (routeId: string) => void;
  toggleSavePlace: (placeId: string) => void;
  toggleLikeMoment: (momentId: string) => void;
  addComment: (momentId: string, comment: MomentComment) => void;
  addMoment: (moment: Moment) => void;
  setMomentThumbnail: (momentId: string, thumbnailUri: string) => void;

  startWalk: (routeId: string, routeTitle: string, distanceTotalKm: number) => void;
  tickWalk: () => void;
  togglePauseWalk: () => void;
  resumeWalk: () => void;
  pauseWalkForCapture: () => void;
  resumeWalkAfterCapture: () => void;
  finishWalk: () => CompletedWalk | null;

  toggleJoinGroup: (groupId: string) => void;
  createCommunityGroup: (input: {
    name: string;
    description: string;
    topic?: string;
    privacy?: 'public' | 'private';
    inviteCode?: string;
  }) => CommunityGroup;
  joinPrivateGroup: (groupId: string, code: string) => { ok: boolean; error?: string };
  createCommunityEvent: (input: {
    groupId: string;
    groupName: string;
    title: string;
    dateLabel: string;
    place: string;
    routeId: string;
    category: string;
    coverKey?: string;
    coverUri?: string;
    distanceNote?: string;
    description?: string;
  }) => CommunityEvent;
  toggleRsvpEvent: (eventId: string) => void;
  toggleJoinChallenge: (challengeId: string) => void;

  setDemoFlag: <K extends keyof DemoFlags>(key: K, value: DemoFlags[K]) => void;
  setPublishDraft: (draft: PublishDraft | null) => void;
  updatePublishDraft: (patch: Partial<PublishDraft>) => void;
  addDraftMedia: (items: MomentMediaItem[]) => { addedCount: number; skippedReason?: string };
  removeDraftMedia: (id: string) => void;
  setDraftPrimaryMedia: (id: string) => void;
  clearPublishDraft: () => void;
  showToast: (message: string | null) => void;
  resetDemo: () => void;
}

const initialSeedState = {
  currentUser: MOCK_USER,
  hasSeenWelcome: false,
  moments: MOCK_MOMENTS,
  commentsByMomentId: MOCK_COMMENTS,
  savedRouteIds: ['route-passadicos-ria'],
  savedPlaceIds: [] as string[],
  activeWalk: null as WalkSession | null,
  walkPausedForCapture: false,
  completedWalks: [] as CompletedWalk[],
  joinedGroupIds: ['grp-1'],
  customGroups: [] as CommunityGroup[],
  customEvents: [] as CommunityEvent[],
  rsvpEventIds: [] as string[],
  joinedChallengeIds: ['challenge-pedais'],
  notifications: MOCK_NOTIFICATIONS,
  notificationsEnabled: true,
  demoPasswordUpdatedAt: null as string | null,
  demoFlags: {
    simulateNoGps: false,
    simulateNetworkFailure: false,
  },
  publishDraft: null as PublishDraft | null,
  toastMessage: null as string | null,
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialSeedState,

      loginDemo: (user) => set({ currentUser: user ?? MOCK_USER, hasSeenWelcome: true }),
      logout: () =>
        set({
          currentUser: null,
          hasSeenWelcome: false,
          activeWalk: null,
          walkPausedForCapture: false,
          publishDraft: null,
        }),

      updateProfile: (patch) =>
        set((state) => ({
          currentUser: state.currentUser ? { ...state.currentUser, ...patch } : null,
          toastMessage: 'Perfil atualizado',
        })),

      changeDemoPassword: (newPassword) => {
        if (newPassword.trim().length < 6) {
          return {
            ok: false,
            error: 'A nova palavra-passe deve ter pelo menos 6 caracteres.',
          };
        }
        set({
          demoPasswordUpdatedAt: new Date().toISOString(),
          toastMessage: 'Palavra-passe atualizada (demonstração)',
        });
        return { ok: true };
      },

      setNotificationsEnabled: (enabled) => set({ notificationsEnabled: enabled }),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({ ...n, read: true })),
        })),

      toggleSaveRoute: (routeId) =>
        set((state) => {
          const exists = state.savedRouteIds.includes(routeId);
          return {
            savedRouteIds: exists
              ? state.savedRouteIds.filter((id) => id !== routeId)
              : [...state.savedRouteIds, routeId],
            toastMessage: exists
              ? 'Percurso removido dos guardados'
              : 'Percurso guardado nos favoritos',
          };
        }),

      toggleSavePlace: (placeId) =>
        set((state) => {
          const exists = state.savedPlaceIds.includes(placeId);
          return {
            savedPlaceIds: exists
              ? state.savedPlaceIds.filter((id) => id !== placeId)
              : [...state.savedPlaceIds, placeId],
            toastMessage: exists ? 'Local removido dos guardados' : 'Local guardado nos favoritos',
          };
        }),

      toggleLikeMoment: (momentId) =>
        set((state) => ({
          moments: state.moments.map((m) =>
            m.id === momentId
              ? {
                  ...m,
                  likedByMe: !m.likedByMe,
                  likesCount: m.likedByMe ? Math.max(0, m.likesCount - 1) : m.likesCount + 1,
                }
              : m
          ),
        })),

      addComment: (momentId, comment) =>
        set((state) => {
          const prev = state.commentsByMomentId[momentId] ?? [];
          return {
            commentsByMomentId: {
              ...state.commentsByMomentId,
              [momentId]: [...prev, comment],
            },
            moments: state.moments.map((m) =>
              m.id === momentId ? { ...m, commentsCount: m.commentsCount + 1 } : m
            ),
            toastMessage: 'Comentário publicado',
          };
        }),

      addMoment: (moment) =>
        set((state) => ({
          moments: [moment, ...state.moments],
          activeWalk: state.activeWalk
            ? {
                ...state.activeWalk,
                momentsCapturedCount: state.activeWalk.momentsCapturedCount + 1,
              }
            : null,
          currentUser: state.currentUser
            ? {
                ...state.currentUser,
                stats: {
                  ...state.currentUser.stats,
                  momentsCount: state.currentUser.stats.momentsCount + 1,
                },
              }
            : null,
        })),

      setMomentThumbnail: (momentId, thumbnailUri) =>
        set((state) => ({
          moments: state.moments.map((m) =>
            m.id === momentId ? { ...m, thumbnailUri } : m
          ),
        })),

      startWalk: (routeId, routeTitle, distanceTotalKm) =>
        set({
          activeWalk: {
            routeId,
            routeTitle,
            startedAt: new Date().toISOString(),
            status: 'active',
            trackIndex: 0,
            distanceDoneKm: 0,
            distanceTotalKm,
            elapsedSeconds: 0,
            momentsCapturedCount: 0,
          },
          toastMessage: `Percurso iniciado: ${routeTitle}`,
        }),

      tickWalk: () =>
        set((state) => {
          const walk = state.activeWalk;
          if (!walk || walk.status !== 'active') return state;
          const route = MOCK_ROUTES.find((r) => r.id === walk.routeId);
          const maxIndex = Math.max(0, (route?.geometry.coordinates.length ?? 2) - 1);
          const nextIndex = Math.min(maxIndex, walk.trackIndex + 1);
          const nextDistance = Math.min(
            walk.distanceTotalKm,
            Number((walk.distanceDoneKm + 0.08).toFixed(2))
          );
          return {
            activeWalk: {
              ...walk,
              trackIndex: nextIndex,
              distanceDoneKm: nextDistance,
              elapsedSeconds: walk.elapsedSeconds + 2,
            },
          };
        }),

      togglePauseWalk: () =>
        set((state) =>
          state.activeWalk
            ? {
                activeWalk: {
                  ...state.activeWalk,
                  status: state.activeWalk.status === 'active' ? 'paused' : 'active',
                },
                walkPausedForCapture: false,
              }
            : state
        ),

      resumeWalk: () =>
        set((state) =>
          state.activeWalk && state.activeWalk.status === 'paused'
            ? {
                activeWalk: {
                  ...state.activeWalk,
                  status: 'active',
                },
                walkPausedForCapture: false,
              }
            : { walkPausedForCapture: false }
        ),

      pauseWalkForCapture: () =>
        set((state) =>
          state.activeWalk && state.activeWalk.status === 'active'
            ? {
                activeWalk: {
                  ...state.activeWalk,
                  status: 'paused',
                },
                walkPausedForCapture: true,
              }
            : state
        ),

      resumeWalkAfterCapture: () =>
        set((state) =>
          state.activeWalk && state.walkPausedForCapture
            ? {
                activeWalk: {
                  ...state.activeWalk,
                  status: 'active',
                },
                walkPausedForCapture: false,
              }
            : { walkPausedForCapture: false }
        ),

      finishWalk: () => {
        const walk = get().activeWalk;
        if (!walk) return null;
        const completed: CompletedWalk = {
          id: `walk-${Date.now()}`,
          routeId: walk.routeId,
          routeTitle: walk.routeTitle,
          completedAt: new Date().toISOString(),
          distanceKm: walk.distanceDoneKm > 0 ? walk.distanceDoneKm : 0.4,
          durationSeconds: walk.elapsedSeconds > 0 ? walk.elapsedSeconds : 60,
          momentsCapturedCount: walk.momentsCapturedCount,
        };
        set((state) => ({
          activeWalk: null,
          walkPausedForCapture: false,
          completedWalks: [completed, ...state.completedWalks],
          currentUser: state.currentUser
            ? {
                ...state.currentUser,
                stats: {
                  ...state.currentUser.stats,
                  routesCompleted: state.currentUser.stats.routesCompleted + 1,
                },
              }
            : null,
          toastMessage: 'Passeio guardado no teu perfil',
        }));
        return completed;
      },

      toggleJoinGroup: (groupId) =>
        set((state) => {
          const joined = state.joinedGroupIds.includes(groupId);
          return {
            joinedGroupIds: joined
              ? state.joinedGroupIds.filter((id) => id !== groupId)
              : [...state.joinedGroupIds, groupId],
            toastMessage: joined ? 'Saíste do grupo' : 'Adesão ao grupo confirmada',
          };
        }),

      createCommunityGroup: ({ name, description, topic, privacy, inviteCode }) => {
        const cleanTopic = topic?.trim() || 'Caminhadas';
        const groupPrivacy: 'public' | 'private' = privacy === 'private' ? 'private' : 'public';
        const generatedCode = `RIA-${Math.floor(1000 + Math.random() * 9000)}`;
        const resolvedCode =
          groupPrivacy === 'private'
            ? inviteCode?.trim().toUpperCase() || generatedCode
            : undefined;
        const iconKey: CommunityGroup['iconKey'] =
          cleanTopic === 'Ciclismo'
            ? 'bike'
            : cleanTopic === 'Desafios eco'
              ? 'bird'
              : cleanTopic === 'Corrida em trilho'
                ? 'trail'
                : 'users';
        const newGroup: CommunityGroup = {
          id: `grp-custom-${Date.now()}`,
          name: name.trim(),
          topic: cleanTopic,
          subtitle: description.trim() || 'Grupo de teste criado por ti em Aveiro',
          description:
            description.trim() ||
            'Grupo de teste criado para organizar passeios e encontros na região de Aveiro.',
          iconKey,
          filterCategory: cleanTopic,
          isUserCreated: true,
          privacy: groupPrivacy,
          inviteCode: resolvedCode,
          membersCount: 1,
        };
        set((state) => ({
          customGroups: [newGroup, ...state.customGroups],
          joinedGroupIds: state.joinedGroupIds.includes(newGroup.id)
            ? state.joinedGroupIds
            : [newGroup.id, ...state.joinedGroupIds],
          toastMessage:
            groupPrivacy === 'private'
              ? `Grupo privado criado · Código: ${resolvedCode}`
              : 'Grupo criado com sucesso',
        }));
        return newGroup;
      },

      joinPrivateGroup: (groupId, code) => {
        const allGroups = [...get().customGroups, ...MOCK_GROUPS];
        const group = allGroups.find((g) => g.id === groupId);
        if (!group) {
          return { ok: false, error: 'Grupo não encontrado.' };
        }
        const expected = group.inviteCode?.trim().toUpperCase();
        const provided = code.trim().toUpperCase();
        if (!expected || provided !== expected) {
          return {
            ok: false,
            error: 'Código especial inválido. Verifica e tenta novamente.',
          };
        }
        set((state) => ({
          joinedGroupIds: state.joinedGroupIds.includes(groupId)
            ? state.joinedGroupIds
            : [...state.joinedGroupIds, groupId],
          toastMessage: 'Adesão ao grupo privado confirmada',
        }));
        return { ok: true };
      },

      createCommunityEvent: ({
        groupId,
        groupName,
        title,
        dateLabel,
        place,
        routeId,
        category,
        coverKey,
        coverUri,
        distanceNote,
        description,
      }) => {
        const initials =
          groupName
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((part) => part[0])
            .join('')
            .toUpperCase() || 'GR';
        const newEvent: CommunityEvent = {
          id: `evt-custom-${Date.now()}`,
          title: title.trim(),
          dateLabel: dateLabel.trim(),
          place: place.trim(),
          organizer: groupName.trim(),
          organizerRole: 'Grupo da comunidade',
          organizerInitials: initials,
          participantsCount: 1,
          attendeeUnit: 'inscritos',
          badgeLabel: 'Novo evento',
          coverKey: coverUri ? undefined : coverKey || 'sunset',
          coverUri,
          distanceNote: distanceNote?.trim() || undefined,
          description: description?.trim() || undefined,
          category: category.trim() || 'Caminhadas',
          routeId,
          groupId,
          isUserCreated: true,
        };
        set((state) => ({
          customEvents: [newEvent, ...state.customEvents],
          rsvpEventIds: state.rsvpEventIds.includes(newEvent.id)
            ? state.rsvpEventIds
            : [newEvent.id, ...state.rsvpEventIds],
          toastMessage: 'Evento publicado na comunidade',
        }));
        return newEvent;
      },

      toggleRsvpEvent: (eventId) =>
        set((state) => {
          const going = state.rsvpEventIds.includes(eventId);
          return {
            rsvpEventIds: going
              ? state.rsvpEventIds.filter((id) => id !== eventId)
              : [...state.rsvpEventIds, eventId],
            toastMessage: going ? 'Presença cancelada' : 'Presença confirmada no evento',
          };
        }),

      toggleJoinChallenge: (challengeId) =>
        set((state) => {
          const active = state.joinedChallengeIds.includes(challengeId);
          return {
            joinedChallengeIds: active
              ? state.joinedChallengeIds.filter((id) => id !== challengeId)
              : [...state.joinedChallengeIds, challengeId],
            toastMessage: active
              ? 'Participação no desafio removida'
              : 'A participar no desafio!',
          };
        }),

      setDemoFlag: (key, value) =>
        set((state) => ({
          demoFlags: {
            ...state.demoFlags,
            [key]: value,
          },
        })),

      setPublishDraft: (draft) => set({ publishDraft: draft }),

      updatePublishDraft: (patch) =>
        set((state) => ({
          publishDraft: state.publishDraft ? { ...state.publishDraft, ...patch } : null,
        })),

      addDraftMedia: (items) => {
        const current = get().publishDraft;
        if (!current) {
          return { addedCount: 0, skippedReason: 'Rascunho não inicializado.' };
        }
        const result = appendMediaItems(current.media, items);
        set({
          publishDraft: {
            ...current,
            media: result.next,
          },
          toastMessage: result.skippedReason ?? get().toastMessage,
        });
        return { addedCount: result.addedCount, skippedReason: result.skippedReason };
      },

      removeDraftMedia: (id) =>
        set((state) => ({
          publishDraft: state.publishDraft
            ? {
                ...state.publishDraft,
                media: removeMediaItem(state.publishDraft.media, id),
              }
            : null,
        })),

      setDraftPrimaryMedia: (id) =>
        set((state) => ({
          publishDraft: state.publishDraft
            ? {
                ...state.publishDraft,
                media: setPrimaryMediaItem(state.publishDraft.media, id),
              }
            : null,
        })),

      clearPublishDraft: () => set({ publishDraft: null }),

      showToast: (message) => set({ toastMessage: message }),

      resetDemo: () =>
        set({
          ...initialSeedState,
          toastMessage: 'Dados de demonstração repostos',
        }),
    }),
    {
      name: 'moments-store-v1',
      version: 6,
      storage: createJSONStorage(() => safeStorage),
      migrate: (persistedState, version) => {
        let next = (persistedState ?? {}) as Partial<AppState>;
        if (version < 2 && Array.isArray(next.moments)) {
          const existingIds = new Set(next.moments.map((m) => m.id));
          const missingSeedMoments = MOCK_MOMENTS.filter((m) => !existingIds.has(m.id));
          next = {
            ...next,
            moments: [...next.moments, ...missingSeedMoments],
          };
        }
        if (version < 3 && Array.isArray(next.moments)) {
          next = {
            ...next,
            moments: next.moments.map((m) => ({
              ...m,
              thumbnailUri: isTinyDataUri(m.thumbnailUri) ? m.thumbnailUri : undefined,
              media: m.media?.map((item) => ({
                ...item,
                thumbnailUri: isTinyDataUri(item.thumbnailUri)
                  ? item.thumbnailUri
                  : undefined,
              })),
            })),
          };
        }
        if (version < 4) {
          next = {
            ...next,
            customGroups: Array.isArray(next.customGroups) ? next.customGroups : [],
          };
        }
        if (version < 5) {
          next = {
            ...next,
            customEvents: Array.isArray(next.customEvents) ? next.customEvents : [],
            demoPasswordUpdatedAt:
              typeof next.demoPasswordUpdatedAt === 'string' ? next.demoPasswordUpdatedAt : null,
          };
        }
        if (version < 6) {
          next = {
            ...next,
            hasSeenWelcome: false,
          };
        }
        return next;
      },
      partialize: (state) => ({
        currentUser: state.currentUser,
        hasSeenWelcome: state.hasSeenWelcome,
        moments: state.moments,
        commentsByMomentId: state.commentsByMomentId,
        savedRouteIds: state.savedRouteIds,
        savedPlaceIds: state.savedPlaceIds,
        activeWalk: state.activeWalk,
        completedWalks: state.completedWalks,
        joinedGroupIds: state.joinedGroupIds,
        customGroups: state.customGroups,
        customEvents: state.customEvents,
        rsvpEventIds: state.rsvpEventIds,
        joinedChallengeIds: state.joinedChallengeIds,
        notifications: state.notifications,
        notificationsEnabled: state.notificationsEnabled,
        demoPasswordUpdatedAt: state.demoPasswordUpdatedAt,
        demoFlags: state.demoFlags,
      }),
    }
  )
);
