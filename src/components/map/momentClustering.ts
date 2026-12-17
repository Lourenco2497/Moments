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

export function clusterMapMoments(
  moments: MapMomentPin[],
  thresholdKm = 0.25
): MapMomentCluster[] {
  const clusters: MapMomentCluster[] = [];

  for (const moment of moments) {
    let matched: MapMomentCluster | null = null;
    for (const c of clusters) {
      if (haversineKm(c.coord, moment.coord) <= thresholdKm) {
        matched = c;
        break;
      }
    }

    if (matched) {
      matched.moments.push(moment);
      matched.count = matched.moments.length;
      if (!matched.secondaryImageUrl && moment.imageUrl) {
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
