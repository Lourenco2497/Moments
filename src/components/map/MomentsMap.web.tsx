import { Crosshair, Layers, Minus, Plus } from 'lucide-react-native';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { LatLng } from '@/types/geo';
import { buildLeafletHtml } from './leafletTemplate';
import { clusterMapMoments } from './momentClustering';
import { MomentsMapProps } from './MomentsMap.types';

export function MomentsMap({
  routes = [],
  pois = [],
  moments = [],
  selectedRouteId = null,
  selectedPoiId = null,
  userCoord = null,
  pickedCoord = null,
  pickMode = false,
  focusCoord = null,
  focusBoundsCoords = null,
  showRoutes = true,
  showPois = true,
  showRouteMarkers = false,
  interactiveControls = true,
  height,
  onSelectRoute,
  onSelectPoi,
  onSelectMoment,
  onSelectMomentCluster,
  onPickCoord,
  onMapTap,
}: MomentsMapProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [ready, setReady] = useState(false);
  const [basemap, setBasemap] = useState<'satellite' | 'street'>('satellite');

  const html = useMemo(() => buildLeafletHtml(), []);

  const momentClusters = useMemo(() => clusterMapMoments(moments), [moments]);

  const payload = useMemo(
    () => ({
      routes,
      pois,
      momentClusters,
      selectedRouteId,
      selectedPoiId,
      userCoord,
      pickedCoord,
      pickMode,
      focusCoord,
      focusBoundsCoords,
      showRoutes,
      showPois,
      showRouteMarkers,
    }),
    [
      routes,
      pois,
      momentClusters,
      selectedRouteId,
      selectedPoiId,
      userCoord,
      pickedCoord,
      pickMode,
      focusCoord,
      focusBoundsCoords,
      showRoutes,
      showPois,
      showRouteMarkers,
    ]
  );

  useEffect(() => {
    const handler = (event: MessageEvent) => {
      if (iframeRef.current?.contentWindow && event.source !== iframeRef.current.contentWindow) {
        return;
      }
      if (typeof event.data !== 'string') return;
      try {
        const msg = JSON.parse(event.data) as {
          type: string;
          payload?: Record<string, unknown>;
        };
        if (msg.type === 'ready') setReady(true);
        else if (msg.type === 'selectRoute' && typeof msg.payload?.id === 'string') {
          onSelectRoute?.(msg.payload.id);
        } else if (msg.type === 'selectPoi' && typeof msg.payload?.id === 'string') {
          onSelectPoi?.(msg.payload.id);
        } else if (msg.type === 'selectMomentCluster' && Array.isArray(msg.payload?.ids)) {
          const ids = msg.payload.ids.filter((v): v is string => typeof v === 'string');
          onSelectMomentCluster?.(ids);
          if (ids.length === 1) {
            onSelectMoment?.(ids[0]);
          }
        } else if (msg.type === 'selectMoment' && typeof msg.payload?.id === 'string') {
          onSelectMoment?.(msg.payload.id);
        } else if (
          msg.type === 'pickCoord' &&
          typeof msg.payload?.latitude === 'number' &&
          typeof msg.payload?.longitude === 'number'
        ) {
          onPickCoord?.(msg.payload as unknown as LatLng);
        } else if (msg.type === 'mapTap') {
          onMapTap?.();
        }
      } catch {
        // ignore non-map messages
      }
    };
    window.addEventListener('message', handler);
    return () => window.removeEventListener('message', handler);
  }, [onSelectRoute, onSelectPoi, onSelectMoment, onSelectMomentCluster, onPickCoord, onMapTap]);

  useEffect(() => {
    if (!ready) return;
    const win = iframeRef.current?.contentWindow as
      | (Window & { __momentsMap?: { setState: (p: unknown) => void } })
      | null
      | undefined;
    win?.__momentsMap?.setState(payload);
  }, [ready, payload]);

  const callMap = (fn: string, arg?: string) => {
    const win = iframeRef.current?.contentWindow as
      | (Window & { __momentsMap?: Record<string, (a?: string) => void> })
      | null
      | undefined;
    win?.__momentsMap?.[fn]?.(arg);
  };

  return (
    <View style={[styles.container, height ? { height } : styles.fill]}>
      <iframe
        ref={iframeRef}
        title="Mapa Moments"
        srcDoc={html}
        style={{ width: '100%', height: '100%', border: 0 }}
      />
      {interactiveControls ? (
        <>
          <Pressable
            onPress={() => {
              const next = basemap === 'satellite' ? 'street' : 'satellite';
              setBasemap(next);
              callMap('setBasemap', next);
            }}
            style={styles.layerBtn}>
            <Layers size={18} color={COLORS.primary} />
            <Text style={styles.layerText}>
              {basemap === 'satellite' ? 'Satélite' : 'Mapa'}
            </Text>
          </Pressable>
          <View style={styles.zoomStack}>
            <Pressable onPress={() => callMap('zoomIn')} style={styles.ctrlBtn}>
              <Plus size={18} color={COLORS.text} />
            </Pressable>
            <Pressable onPress={() => callMap('zoomOut')} style={styles.ctrlBtn}>
              <Minus size={18} color={COLORS.text} />
            </Pressable>
            <Pressable onPress={() => callMap('recenter')} style={styles.ctrlBtn}>
              <Crosshair size={18} color={COLORS.primary} />
            </Pressable>
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { position: 'relative', overflow: 'hidden', backgroundColor: COLORS.tintGreen },
  fill: { flex: 1 },
  layerBtn: {
    position: 'absolute',
    left: SPACING.md,
    top: SPACING.md,
    height: 36,
    paddingHorizontal: 10,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  layerText: { fontFamily: FONTS.subheading, fontSize: 12, color: COLORS.primary },
  zoomStack: { position: 'absolute', right: SPACING.md, top: SPACING.md, gap: 6 },
  ctrlBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
