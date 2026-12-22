import { Crosshair, Layers, Minus, Plus, RotateCcw } from 'lucide-react-native';
import { ComponentType, Ref, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { WebView, WebViewMessageEvent, WebViewProps } from 'react-native-webview';
import { COLORS, FONTS, RADIUS, SPACING } from '@/theme/tokens';
import { LatLng } from '@/types/geo';
import { buildLeafletHtml } from './leafletTemplate';
import { clusterMapMoments } from './momentClustering';
import { MomentsMapProps } from './MomentsMap.types';

const NativeWebView = WebView as unknown as ComponentType<
  WebViewProps & { ref?: Ref<WebView>; key?: number }
>;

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
  const webRef = useRef<WebView>(null);
  const [ready, setReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [basemap, setBasemap] = useState<'satellite' | 'street'>('satellite');
  const [reloadNonce, setReloadNonce] = useState(0);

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
    if (!ready) return;
    const serialized = JSON.stringify(payload)
      .replace(/\u2028/g, '\\u2028')
      .replace(/\u2029/g, '\\u2029');
    const js = `try { window.__momentsMap && window.__momentsMap.setState(${serialized}); } catch (e) {} true;`;
    webRef.current?.injectJavaScript(js);
  }, [ready, payload]);

  const toggleBasemap = () => {
    const next = basemap === 'satellite' ? 'street' : 'satellite';
    setBasemap(next);
    webRef.current?.injectJavaScript(
      `window.__momentsMap && window.__momentsMap.setBasemap(${JSON.stringify(next)}); true;`
    );
  };

  const handleMessage = (event: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(event.nativeEvent.data) as {
        type: string;
        payload?: Record<string, unknown>;
      };
      if (msg.type === 'ready') {
        setReady(true);
        setHasError(false);
      } else if (msg.type === 'error') {
        setHasError(true);
      } else if (msg.type === 'selectRoute' && typeof msg.payload?.id === 'string') {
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
      // ignore malformed bridge event
    }
  };

  return (
    <View style={[styles.container, height ? { height } : styles.fill]}>
      <NativeWebView
        key={reloadNonce}
        ref={webRef}
        originWhitelist={['*']}
        source={{ html, baseUrl: 'https://moments.ua.pt' }}
        onMessage={handleMessage}
        onError={() => setHasError(true)}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        nestedScrollEnabled
        onContentProcessDidTerminate={() => {
          setReady(false);
          setReloadNonce((n) => n + 1);
        }}
        style={styles.webview}
      />

      {hasError ? (
        <View style={styles.errorOverlay}>
          <Text style={styles.errorText}>Não foi possível carregar os tiles do mapa.</Text>
          <Pressable
            onPress={() => {
              setHasError(false);
              setReady(false);
              setReloadNonce((n) => n + 1);
            }}
            style={styles.retryBtn}>
            <RotateCcw size={15} color={COLORS.surface} />
            <Text style={styles.retryText}>Tentar novamente</Text>
          </Pressable>
        </View>
      ) : null}

      {interactiveControls && !hasError ? (
        <>
          <Pressable
            onPress={toggleBasemap}
            style={styles.layerBtn}
            accessibilityLabel="Alternar camadas do mapa">
            <Layers size={18} color={COLORS.primary} />
            <Text style={styles.layerText}>
              {basemap === 'satellite' ? 'Satélite' : 'Mapa'}
            </Text>
          </Pressable>

          <View style={styles.zoomStack}>
            <Pressable
              onPress={() =>
                webRef.current?.injectJavaScript(
                  'window.__momentsMap && window.__momentsMap.zoomIn(); true;'
                )
              }
              style={styles.ctrlBtn}
              accessibilityLabel="Aproximar mapa">
              <Plus size={18} color={COLORS.text} />
            </Pressable>
            <Pressable
              onPress={() =>
                webRef.current?.injectJavaScript(
                  'window.__momentsMap && window.__momentsMap.zoomOut(); true;'
                )
              }
              style={styles.ctrlBtn}
              accessibilityLabel="Afastar mapa">
              <Minus size={18} color={COLORS.text} />
            </Pressable>
            <Pressable
              onPress={() =>
                webRef.current?.injectJavaScript(
                  'window.__momentsMap && window.__momentsMap.recenter(); true;'
                )
              }
              style={styles.ctrlBtn}
              accessibilityLabel="Centrar mapa">
              <Crosshair size={18} color={COLORS.primary} />
            </Pressable>
          </View>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: COLORS.tintGreen,
  },
  fill: {
    flex: 1,
  },
  webview: {
    flex: 1,
    backgroundColor: COLORS.tintGreen,
  },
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
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  layerText: {
    fontFamily: FONTS.subheading,
    fontSize: 12,
    color: COLORS.primary,
  },
  zoomStack: {
    position: 'absolute',
    right: SPACING.md,
    top: SPACING.md,
    gap: 6,
  },
  ctrlBtn: {
    width: 38,
    height: 38,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  errorOverlay: {
    ...StyleSheet.absoluteFill,
    backgroundColor: COLORS.tintGreen,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
    gap: SPACING.sm,
  },
  errorText: {
    fontFamily: FONTS.subheading,
    fontSize: 14,
    color: COLORS.text,
    textAlign: 'center',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
  },
  retryText: {
    fontFamily: FONTS.heading,
    fontSize: 13,
    color: COLORS.surface,
  },
});
