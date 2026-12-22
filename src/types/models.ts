import { GeoLineString, GeoPoint, LatLng } from './geo';

export type Coordinate = LatLng;

export type PoiCategory = 'Património' | 'Miradouro' | 'Natureza' | 'Apoio';

export const MAX_MOMENT_PHOTOS = 10;
export const MAX_MOMENT_VIDEOS = 1;

export interface MomentMediaItem {
  id: string;
  uri: string | number;
  thumbnailUri?: string;
  type: 'photo' | 'video';
  source: 'camera' | 'gallery';
}

export interface User {
  id: string;
  name: string;
  handle: string;
  email: string;
  location: string;
  memberSince: string;
  bio: string;
  avatarUri?: string | number;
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
  geometry: GeoLineString;
  momentsCount: number;
  coverKey: string;
}

export interface PointOfInterest {
  id: string;
  name: string;
  category: PoiCategory;
  summary: string;
  geometry: GeoPoint;
  routeId?: string;
}

export interface Moment {
  id: string;
  title: string;
  description: string;
  imageUri: string | number;
  thumbnailUri?: string;
  mediaType: 'photo' | 'video';
  media?: MomentMediaItem[];
  authorId: string;
  authorName: string;
  authorHandle: string;
  routeId?: string;
  routeName?: string;
  locationName: string;
  geometry: GeoPoint;
  category?: string;
  visibility: 'public' | 'private';
  source?: 'walk' | 'feed';
  createdAt: string;
  likesCount: number;
  likedByMe?: boolean;
  commentsCount: number;
}

export interface MomentComment {
  id: string;
  momentId: string;
  authorName: string;
  authorHandle: string;
  text: string;
  createdAt: string;
}

export interface WalkSession {
  routeId: string;
  routeTitle: string;
  startedAt: string;
  status: 'active' | 'paused';
  trackIndex: number;
  distanceDoneKm: number;
  distanceTotalKm: number;
  elapsedSeconds: number;
  momentsCapturedCount: number;
}

export interface CompletedWalk {
  id: string;
  routeId: string;
  routeTitle: string;
  completedAt: string;
  distanceKm: number;
  durationSeconds: number;
  momentsCapturedCount: number;
}

export interface CommunityGroup {
  id: string;
  name: string;
  topic: string;
  subtitle?: string;
  iconKey?: 'bike' | 'bird' | 'trail' | 'users';
  filterCategory?: string;
  isUserCreated?: boolean;
  privacy?: 'public' | 'private';
  inviteCode?: string;
  membersCount: number;
  description: string;
  routeId?: string;
}

export interface CommunityEvent {
  id: string;
  title: string;
  dateLabel: string;
  place: string;
  organizer: string;
  organizerRole?: string;
  organizerInitials?: string;
  participantsCount: number;
  attendeeUnit?: string;
  badgeLabel?: string;
  coverKey?: string;
  coverUri?: string | number;
  distanceNote?: string;
  description?: string;
  groupId?: string;
  isUserCreated?: boolean;
  category: string;
  routeId?: string;
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  progressKm: number;
  goalKm: number;
  daysLeft: number;
  participantsCount: number;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  targetType?: 'moment' | 'route' | 'community';
  targetId?: string;
}

export interface PublishDraft {
  media: MomentMediaItem[];
  saveToGallery: boolean;
  title: string;
  description: string;
  category?: string;
  visibility: 'public' | 'private';
  locationName: string;
  coordinate: LatLng;
  routeId?: string;
  routeName?: string;
}

export interface DemoFlags {
  simulateNoGps: boolean;
  simulateNetworkFailure: boolean;
}
