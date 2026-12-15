export interface Coordinate {
  latitude: number;
  longitude: number;
}

export interface User {
  id: string;
  name: string;
  handle: string;
  location: string;
  memberSince: string;
  bio: string;
  interests: string[];
  stats: {
    routesCompleted: number;
    momentsCount: number;
    achievementsCount: number;
  };
}

export interface TrailRoute {
  id: string;
  title: string;
  area: string;
  distanceKm: number;
  durationLabel: string;
  difficulty: 'Fácil' | 'Moderado' | 'Exigente';
  type: 'Ida e volta' | 'Circular';
  surface: string;
  summary: string;
  tips: string[];
  coordinates: Coordinate[];
  momentsCount: number;
}

export interface PointOfInterest {
  id: string;
  name: string;
  category: 'Património' | 'Natureza' | 'Miradouro' | 'Apoio';
  summary: string;
  coordinate: Coordinate;
  routeId?: string;
}

export interface Moment {
  id: string;
  title: string;
  description: string;
  imageUri: string;
  authorId: string;
  authorName: string;
  authorHandle: string;
  routeId?: string;
  routeName?: string;
  locationName: string;
  coordinate: Coordinate;
  category?: string;
  visibility?: 'public' | 'private';
  createdAt: string;
  likesCount: number;
  likedByMe?: boolean;
  commentsCount: number;
}

export interface WalkSession {
  routeId: string;
  routeTitle: string;
  startedAt: string;
  status: 'active' | 'paused';
  distanceDoneKm: number;
  distanceTotalKm: number;
}
