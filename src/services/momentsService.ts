import { MOCK_MOMENTS } from '@/mocks/data';
import { Moment } from '@/types/models';

export const momentsService = {
  async listMoments(): Promise<Moment[]> {
    return MOCK_MOMENTS;
  },
  async createMoment(input: Omit<Moment, 'id' | 'createdAt' | 'likesCount' | 'commentsCount'>): Promise<Moment> {
    return {
      ...input,
      id: `moment-${Date.now()}`,
      createdAt: new Date().toISOString(),
      likesCount: 0,
      commentsCount: 0,
    };
  },
};
