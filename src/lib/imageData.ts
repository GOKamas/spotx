/**
 * Μετατρέπει εικόνες (webp/png) σε PNG data URI για τις κάρτες (Open Graph) και τα εικονίδια του app.
 *
 * Χρησιμοποιεί WebAssembly (jSquash) αντί για το native "sharp", ώστε να δουλεύει
 * ίδια σε Windows, Mac και Linux/Vercel — το sharp στα Windows έσπαγε το build.
 */
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import decodeWebp, { init as initWebp } from '@jsquash/webp/decode.js';
import encodePng, { init as initPng } from '@jsquash/png/encode.js';

export interface PngData {
  uri: string;
  width: number;
  height: number;
}

let ready: Promise<void> | null = null;

function initCodecs() {
  ready ??= (async () => {
    const dir = join(process.cwd(), 'node_modules', '@jsquash');
    const [webpWasm, pngWasm] = await Promise.all([
      readFile(join(dir, 'webp', 'codec', 'dec', 'webp_dec.wasm')),
      readFile(join(dir, 'png', 'codec', 'pkg', 'squoosh_png_bg.wasm')),
    ]);
    await initWebp(await WebAssembly.compile(webpWasm));
    await initPng(await WebAssembly.compile(pngWasm));
  })();
  return ready;
}

const isPng = (b: Uint8Array) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
const isWebp = (b: Uint8Array) =>
  b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50;

/** Διαβάζει εικόνα από το /public ή από URL και τη δίνει ως PNG */
export async function loadPng(src: string): Promise<PngData> {
  let bytes: Uint8Array;
  if (src.startsWith('http')) {
    const res = await fetch(src);
    if (!res.ok) throw new Error(`image fetch failed: ${src}`);
    bytes = new Uint8Array(await res.arrayBuffer());
  } else {
    bytes = new Uint8Array(await readFile(join(process.cwd(), 'public', src)));
  }

  if (isPng(bytes)) {
    // διαστάσεις από το IHDR του PNG
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    return {
      uri: `data:image/png;base64,${Buffer.from(bytes).toString('base64')}`,
      width: view.getUint32(16),
      height: view.getUint32(20),
    };
  }

  if (isWebp(bytes)) {
    await initCodecs();
    const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
    const image = await decodeWebp(ab);
    const png = await encodePng(image);
    return {
      uri: `data:image/png;base64,${Buffer.from(png).toString('base64')}`,
      width: image.width,
      height: image.height,
    };
  }

  throw new Error(`unsupported image format: ${src}`);
}
