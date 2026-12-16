import { MOCK_POIS, MOCK_ROUTES } from '@/mocks/data';
import { Moment, PointOfInterest, TrailRoute } from '@/types/models';
import { simulateMockRequest } from './apiClient';

export interface SearchCatalogResult {
  routes: TrailRoute[];
  pois: PointOfInterest[];
  moments: Moment[];
}

export const routesService = {
  async listRoutes(): Promise<TrailRoute[]> {
    return simulateMockRequest(() => MOCK_ROUTES, { delayMs: 0 });
  },

  async getRouteById(id: string): Promise<TrailRoute | undefined> {
    return simulateMockRequest(() => MOCK_ROUTES.find((r) => r.id === id), { delayMs: 0 });
  },

  async listPois(): Promise<PointOfInterest[]> {
    return simulateMockRequest(() => MOCK_POIS, { delayMs: 0 });
  },

  async getPoiById(id: string): Promise<PointOfInterest | undefined> {
    return simulateMockRequest(() => MOCK_POIS.find((p) => p.id === id), { delayMs: 0 });
  },

  searchLocalCatalog(
    query: string,
    routes: TrailRoute[],
    pois: PointOfInterest[],
    moments: Moment[]
  ): SearchCatalogResult {
    const q = query.trim().toLowerCase();
    if (!q) {
      return { routes, pois, moments };
    }
    return {
      routes: routes.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.area.toLowerCase().includes(q) ||
          r.summary.toLowerCase().includes(q)
      ),
      pois: pois.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.summary.toLowerCase().includes(q)
      ),
      moments: moments.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          m.locationName.toLowerCase().includes(q) ||
          (m.category ?? '').toLowerCase().includes(q) ||
          m.description.toLowerCase().includes(q)
      ),
    };
  },
};
