import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { isTinyDataUri } from './momentMedia';

/**
 * Gera uma miniatura JPEG de 96px (~2-4 KB) em data-URI base64
 * para renderizar nos pins Leaflet dentro da WebView (especialmente iOS WKWebView).
 */
export async function generateMapThumbnail(uri: string): Promise<string | undefined> {
  try {
    const context = ImageManipulator.manipulate(uri, { maxWidth: 96 });
    context.resize({ width: 96 });
    const rendered = await context.renderAsync();
    const saved = await rendered.saveAsync({
      compress: 0.65,
      format: SaveFormat.JPEG,
      base64: true,
    });
    if (!saved.base64) return undefined;
    const dataUri = `data:image/jpeg;base64,${saved.base64}`;
    return isTinyDataUri(dataUri) ? dataUri : undefined;
  } catch {
    return undefined;
  }
}
