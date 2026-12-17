import { useEffect, useRef } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { Moment } from '@/types/models';
import { isTinyDataUri } from '@/utils/momentMedia';
import { generateMapThumbnail } from '@/utils/thumbnailGenerator';

/**
 * Gera em segundo plano miniaturas de 96px para momentos guardados anteriormente
 * com URI local (`file://`) sem `thumbnailUri` válido para a WebView iOS.
 */
export function useBackfillMomentThumbnails(moments: Moment[]) {
  const setMomentThumbnail = useAppStore((s) => s.setMomentThumbnail);
  const attemptedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const pending = moments.filter(
      (m) =>
        typeof m.imageUri === 'string' &&
        !m.imageUri.startsWith('https://') &&
        !isTinyDataUri(m.thumbnailUri) &&
        !attemptedRef.current.has(m.id)
    );
    if (pending.length === 0) return;

    let cancelled = false;
    (async () => {
      for (const m of pending) {
        if (cancelled) break;
        attemptedRef.current.add(m.id);
        if (typeof m.imageUri !== 'string') continue;
        const thumb = await generateMapThumbnail(m.imageUri);
        if (!cancelled && thumb) {
          setMomentThumbnail(m.id, thumb);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [moments, setMomentThumbnail]);
}
