import { haversineKm, LatLng } from '@/types/geo';
import { MapMomentPin } from './MomentsMap.types';

export interface MapMomentCluster {
  id: string;
  coord: LatLng;
  moments: MapMomentPin[];
  count: number;
  primaryImageUrl?: string;
  secondaryImageUrl?: string;
}

export const DEFAULT_CLUSTER_RADIUS_KM = 0.45;

export function countNearbyMoments(
  coord: LatLng,
  moments: { coord: LatLng }[],
  thresholdKm = DEFAULT_CLUSTER_RADIUS_KM
): number {
  let count = 0;
  for (const m of moments) {
    if (haversineKm(coord, m.coord) <= thresholdKm) {
      count += 1;
    }
  }
  return count;
}

export function clusterMapMoments(
  moments: MapMomentPin[],
  thresholdKm = DEFAULT_CLUSTER_RADIUS_KM
): MapMomentCluster[] {
  const clusters: MapMomentCluster[] = [];

  for (const moment of moments) {
    let matched: MapMomentCluster | null = null;
    let bestDist = thresholdKm;
    for (const c of clusters) {
      const dist = haversineKm(c.coord, moment.coord);
      if (dist <= bestDist) {
        bestDist = dist;
        matched = c;
      }
    }

    if (matched) {
      matched.moments.push(moment);
      matched.count = matched.moments.length;
      if (!matched.primaryImageUrl && moment.imageUrl) {
        matched.primaryImageUrl = moment.imageUrl;
      } else if (!matched.secondaryImageUrl && moment.imageUrl) {
        matched.secondaryImageUrl = moment.imageUrl;
      }
    } else {
      clusters.push({
        id: `cluster-${moment.id}`,
        coord: moment.coord,
        moments: [moment],
        count: 1,
        primaryImageUrl: moment.imageUrl,
      });
    }
  }

  return clusters;
}
