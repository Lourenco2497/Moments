import { Image } from 'react-native';

/**
 * Converte uma fonte de imagem React Native (`number` via require ou `string`)
 * num URL/data-URI utilizável dentro do Leaflet em WebView.
 */
export function resolveMapImageUri(
  uri: string | number,
  thumbnailUri?: string
): string | undefined {
  if (thumbnailUri) return thumbnailUri;
  if (typeof uri === 'string') return uri;
  if (typeof uri === 'number') {
    const resolved = Image.resolveAssetSource(uri);
    return resolved?.uri;
  }
  return undefined;
}
