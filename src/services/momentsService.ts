import { MOCK_MOMENTS } from '@/mocks/data';
import { DemoFlags, Moment, MomentComment } from '@/types/models';
import { simulateMockRequest } from './apiClient';

export type CreateMomentInput = Omit<
  Moment,
  'id' | 'createdAt' | 'likesCount' | 'commentsCount' | 'likedByMe'
>;

export const momentsService = {
  async listMoments(): Promise<Moment[]> {
    return simulateMockRequest(() => MOCK_MOMENTS, { delayMs: 0 });
  },

  async listMomentsByRoute(routeId: string, sourceMoments: Moment[] = MOCK_MOMENTS): Promise<Moment[]> {
    return simulateMockRequest(
      () => sourceMoments.filter((m) => m.routeId === routeId && m.visibility !== 'private'),
      { delayMs: 0 }
    );
  },

  async createMoment(input: CreateMomentInput, demoFlags?: DemoFlags): Promise<Moment> {
    return simulateMockRequest(
      () => ({
        ...input,
        id: `moment-${Date.now()}`,
        createdAt: new Date().toISOString(),
        likesCount: 0,
        likedByMe: false,
        commentsCount: 0,
      }),
      {
        shouldFail: Boolean(demoFlags?.simulateNetworkFailure),
        delayMs: 250,
      }
    );
  },

  async addComment(momentId: string, authorName: string, authorHandle: string, text: string): Promise<MomentComment> {
    return simulateMockRequest(
      () => ({
        id: `cmt-${Date.now()}`,
        momentId,
        authorName,
        authorHandle,
        text: text.trim(),
        createdAt: new Date().toISOString(),
      }),
      { delayMs: 80 }
    );
  },
};
