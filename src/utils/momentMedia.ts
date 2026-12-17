import {
  MAX_MOMENT_PHOTOS,
  MAX_MOMENT_VIDEOS,
  MomentMediaItem,
} from '@/types/models';

export interface MediaCounts {
  photos: number;
  videos: number;
  remainingPhotos: number;
  remainingVideos: number;
}

export function countMedia(media: MomentMediaItem[]): MediaCounts {
  let photos = 0;
  let videos = 0;
  for (const item of media) {
    if (item.type === 'video') videos += 1;
    else photos += 1;
  }
  return {
    photos,
    videos,
    remainingPhotos: Math.max(0, MAX_MOMENT_PHOTOS - photos),
    remainingVideos: Math.max(0, MAX_MOMENT_VIDEOS - videos),
  };
}

export function canAddMediaItem(
  media: MomentMediaItem[],
  type: 'photo' | 'video'
): { ok: boolean; reason?: string } {
  const counts = countMedia(media);
  if (type === 'photo' && counts.remainingPhotos <= 0) {
    return {
      ok: false,
      reason: `Limite máximo de ${MAX_MOMENT_PHOTOS} fotografias por momento atingido.`,
    };
  }
  if (type === 'video' && counts.remainingVideos <= 0) {
    return {
      ok: false,
      reason: `Limite máximo de ${MAX_MOMENT_VIDEOS} vídeo por momento atingido.`,
    };
  }
  return { ok: true };
}

export function appendMediaItems(
  existing: MomentMediaItem[],
  incoming: MomentMediaItem[]
): { next: MomentMediaItem[]; addedCount: number; skippedReason?: string } {
  const next = [...existing];
  let addedCount = 0;
  let skippedReason: string | undefined;

  for (const item of incoming) {
    const check = canAddMediaItem(next, item.type);
    if (!check.ok) {
      skippedReason = check.reason;
      continue;
    }
    next.push(item);
    addedCount += 1;
  }

  return { next, addedCount, skippedReason };
}

export function removeMediaItem(
  existing: MomentMediaItem[],
  id: string
): MomentMediaItem[] {
  return existing.filter((item) => item.id !== id);
}

export function setPrimaryMediaItem(
  existing: MomentMediaItem[],
  id: string
): MomentMediaItem[] {
  const target = existing.find((item) => item.id === id);
  if (!target) return existing;
  return [target, ...existing.filter((item) => item.id !== id)];
}

let mediaSequence = 0;

export const MAX_MAP_THUMBNAIL_CHARS = 60_000;

export function isTinyDataUri(uri?: string): uri is string {
  return Boolean(uri && uri.startsWith('data:image/') && uri.length <= MAX_MAP_THUMBNAIL_CHARS);
}

export function createMediaId(prefix = 'media'): string {
  mediaSequence += 1;
  return `${prefix}-${Date.now()}-${mediaSequence}`;
}
