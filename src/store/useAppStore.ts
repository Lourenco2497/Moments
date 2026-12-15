import { create } from 'zustand';
import { MOCK_MOMENTS, MOCK_USER } from '@/mocks/data';
import { Moment, User, WalkSession } from '@/types/models';

interface AppState {
  currentUser: User | null;
  moments: Moment[];
  savedRouteIds: string[];
  activeWalk: WalkSession | null;
  loginDemo: () => void;
  logout: () => void;
  toggleSaveRoute: (routeId: string) => void;
  toggleLikeMoment: (momentId: string) => void;
  addMoment: (moment: Moment) => void;
  startWalk: (routeId: string, routeTitle: string, distanceTotalKm: number) => void;
  togglePauseWalk: () => void;
  finishWalk: () => void;
  resetDemo: () => void;
}

export const useAppStore = create<AppState>((set) => ({
  currentUser: MOCK_USER,
  moments: MOCK_MOMENTS,
  savedRouteIds: ['route-passadicos-ria'],
  activeWalk: null,

  loginDemo: () => set({ currentUser: MOCK_USER }),
  logout: () => set({ currentUser: null, activeWalk: null }),

  toggleSaveRoute: (routeId) =>
    set((state) => ({
      savedRouteIds: state.savedRouteIds.includes(routeId)
        ? state.savedRouteIds.filter((id) => id !== routeId)
        : [...state.savedRouteIds, routeId],
    })),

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

  addMoment: (moment) =>
    set((state) => ({
      moments: [moment, ...state.moments],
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

  startWalk: (routeId, routeTitle, distanceTotalKm) =>
    set({
      activeWalk: {
        routeId,
        routeTitle,
        startedAt: new Date().toISOString(),
        status: 'active',
        distanceDoneKm: 0,
        distanceTotalKm,
      },
    }),

  togglePauseWalk: () =>
    set((state) =>
      state.activeWalk
        ? {
            activeWalk: {
              ...state.activeWalk,
              status: state.activeWalk.status === 'active' ? 'paused' : 'active',
            },
          }
        : state
    ),

  finishWalk: () =>
    set((state) => ({
      activeWalk: null,
      currentUser: state.currentUser
        ? {
            ...state.currentUser,
            stats: {
              ...state.currentUser.stats,
              routesCompleted: state.currentUser.stats.routesCompleted + 1,
            },
          }
        : null,
    })),

  resetDemo: () =>
    set({
      currentUser: MOCK_USER,
      moments: MOCK_MOMENTS,
      savedRouteIds: ['route-passadicos-ria'],
      activeWalk: null,
    }),
}));
