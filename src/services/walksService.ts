import { CompletedWalk } from '@/types/models';
import { simulateMockRequest } from './apiClient';

export const walksService = {
  async saveCompletedWalk(walk: CompletedWalk): Promise<CompletedWalk> {
    return simulateMockRequest(() => walk, { delayMs: 50 });
  },
};
