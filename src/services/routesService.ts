import { MOCK_POIS, MOCK_ROUTES } from '@/mocks/data';
import { PointOfInterest, TrailRoute } from '@/types/models';

// shortcut: devolve dados locais em memória; no 2.º semestre substituir por fetch à API REST
export const routesService = {
  async listRoutes(): Promise<TrailRoute[]> {
    return MOCK_ROUTES;
  },
  async getRouteById(id: string): Promise<TrailRoute | undefined> {
    return MOCK_ROUTES.find((r) => r.id === id);
  },
  async listPois(): Promise<PointOfInterest[]> {
    return MOCK_POIS;
  },
};
