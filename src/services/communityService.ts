import { MOCK_CHALLENGES, MOCK_EVENTS, MOCK_GROUPS } from '@/mocks/data';
import { Challenge, CommunityEvent, CommunityGroup } from '@/types/models';
import { simulateMockRequest } from './apiClient';

export const communityService = {
  async getOverview(): Promise<{
    challenges: Challenge[];
    groups: CommunityGroup[];
    events: CommunityEvent[];
  }> {
    return simulateMockRequest(
      () => ({
        challenges: MOCK_CHALLENGES,
        groups: MOCK_GROUPS,
        events: MOCK_EVENTS,
      }),
      { delayMs: 0 }
    );
  },

  async getGroupById(id: string): Promise<CommunityGroup | undefined> {
    return simulateMockRequest(() => MOCK_GROUPS.find((g) => g.id === id), { delayMs: 0 });
  },

  async getEventById(id: string): Promise<CommunityEvent | undefined> {
    return simulateMockRequest(() => MOCK_EVENTS.find((e) => e.id === id), { delayMs: 0 });
  },

  async getChallengeById(id: string): Promise<Challenge | undefined> {
    return simulateMockRequest(() => MOCK_CHALLENGES.find((c) => c.id === id), { delayMs: 0 });
  },
};
