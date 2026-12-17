import { Image } from 'react-native';
import { getMockThumbnailByAsset } from '@/mocks/mockThumbnails';
import { isTinyDataUri } from '@/utils/momentMedia';

/**
 * Converte uma fonte de imagem React Native (`number` via require ou `string`)
 * num data-URI pequeno ou URL HTTPS utilizável dentro do Leaflet em WebView iOS/Android.
 */
export function resolveMapImageUri(
  uri: string | number,
  thumbnailUri?: string
): string | undefined {
  if (isTinyDataUri(thumbnailUri)) return thumbnailUri;
  if (typeof uri === 'number') {
    const embedded = getMockThumbnailByAsset(uri);
    if (embedded) return embedded;
    return Image.resolveAssetSource(uri)?.uri;
  }
  if (typeof uri === 'string' && (uri.startsWith('https://') || isTinyDataUri(uri))) {
    return uri;
  }
  return undefined;
}
