import { MOCK_USER } from '@/mocks/data';
import { User } from '@/types/models';
import { simulateMockRequest } from './apiClient';

export const authService = {
  async loginDemo(email?: string): Promise<User> {
    return simulateMockRequest(
      () => ({
        ...MOCK_USER,
        email: email?.trim() || MOCK_USER.email,
      }),
      { delayMs: 120 }
    );
  },

  async registerDemo(name: string, email: string): Promise<User> {
    const cleanName = name.trim() || MOCK_USER.name;
    const handleSlug = cleanName
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '');
    return simulateMockRequest(
      () => ({
        ...MOCK_USER,
        id: `user-${Date.now()}`,
        name: cleanName,
        handle: `@${handleSlug || 'explorador'}`,
        email: email.trim() || MOCK_USER.email,
        stats: {
          routesCompleted: 0,
          momentsCount: 0,
          achievementsCount: 1,
        },
      }),
      { delayMs: 120 }
    );
  },

  async logout(): Promise<void> {
    return simulateMockRequest(() => undefined, { delayMs: 50 });
  },
};
