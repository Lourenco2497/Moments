import { Image } from 'react-native';
import { getMockThumbnailByAsset } from '@/mocks/mockThumbnails';

/**
 * Converte uma fonte de imagem React Native (`number` via require ou `string`)
 * num data-URI ou URL HTTPS utilizável dentro do Leaflet em WebView iOS/Android.
 */
export function resolveMapImageUri(
  uri: string | number,
  thumbnailUri?: string
): string | undefined {
  if (thumbnailUri) return thumbnailUri;
  if (typeof uri === 'number') {
    const embedded = getMockThumbnailByAsset(uri);
    if (embedded) return embedded;
    return Image.resolveAssetSource(uri)?.uri;
  }
  if (typeof uri === 'string') return uri;
  return undefined;
}
