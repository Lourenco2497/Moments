import { LatLng } from '@/types/geo';
import { PoiCategory } from '@/types/models';

export interface MapRouteItem {
  id: string;
  title: string;
  coords: LatLng[];
  distanceLabel?: string;
}

export interface MapPoiItem {
  id: string;
  name: string;
  category: PoiCategory;
  coord: LatLng;
}

export interface MapMomentPin {
  id: string;
  title: string;
  coord: LatLng;
  imageUrl?: string;
}

export interface MomentsMapProps {
  routes?: MapRouteItem[];
  pois?: MapPoiItem[];
  moments?: MapMomentPin[];
  selectedRouteId?: string | null;
  selectedPoiId?: string | null;
  userCoord?: LatLng | null;
  pickedCoord?: LatLng | null;
  pickMode?: boolean;
  focusCoord?: LatLng | null;
  focusBoundsCoords?: LatLng[] | null;
  showRoutes?: boolean;
  showPois?: boolean;
  showRouteMarkers?: boolean;
  interactiveControls?: boolean;
  height?: number;
  onSelectRoute?: (routeId: string) => void;
  onSelectPoi?: (poiId: string) => void;
  onSelectMoment?: (momentId: string) => void;
  onSelectMomentCluster?: (momentIds: string[]) => void;
  onPickCoord?: (coord: LatLng) => void;
  onMapTap?: () => void;
}
