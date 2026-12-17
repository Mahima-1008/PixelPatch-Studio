import { sampleSurroundingColor } from './backgroundReconstruction.js';

export const BROWSER_SAFE_FONTS = [
  { label: 'Inter / System Sans', value: 'Inter, system-ui, sans-serif' },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif' },
  { label: 'Verdana', value: 'Verdana, Geneva, sans-serif' },
  { label: 'Trebuchet MS', value: "'Trebuchet MS', sans-serif" },
  { label: 'Georgia (Serif)', value: 'Georgia, serif' },
  { label: 'Times New Roman', value: "'Times New Roman', Times, serif" },
  { label: 'Courier New (Mono)', value: "'Courier New', Courier, monospace" },
];

function rgbToHex(r, g, b) {
  const toHex = (n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Create the default structured edit state for an OCR-detected region.
 */
export function createDefaultRegionEdit(region) {
  const estimatedSize = Math.max(10, Math.min(180, Math.round((region?.bbox?.height || 24) * 0.78)));

  return {
    replacement: {
      enabled: false,
      text: region?.correctedText || region?.originalText || '',
      fontFamily: 'Arial, Helvetica, sans-serif',
      fontSize: estimatedSize,
      fontWeight: '500',
      color: '#171717',
      align: 'left',
      verticalAlign: 'middle',
      letterSpacing: 0,
      lineHeight: 1.2,
      opacity: 1,
      rotation: 0,
      offsetNormX: 0,
      offsetNormY: 0,
      boxWidthScale: 1,
    },
    cleanup: {
      mode: 'none', // 'none' | 'solid' | 'blend'
      padding: 4,
    },
  };
}

/**
 * Heuristic font and color suggestion based on OCR bounding-box geometry and
 * local pixel contrast. This is a rule-based starting suggestion, not a
 * trained font-classification model.
 */
export function suggestFontSettings(region, sourceImage) {
  if (!region?.bbox) return null;

  const { bbox, originalText = '' } = region;
  const estimatedSize = Math.max(10, Math.min(180, Math.round(bbox.height * 0.78)));
  const isAllCaps = originalText.length >= 2 && originalText === originalText.toUpperCase() && /[A-Z]/.test(originalText);
  const estimatedWeight = bbox.height >= 36 || isAllCaps ? '700' : '500';

  let suggestedColor = '#171717';

  if (sourceImage && (sourceImage.naturalWidth || sourceImage.width)) {
    try {
      const w = sourceImage.naturalWidth || sourceImage.width;
      const h = sourceImage.naturalHeight || sourceImage.height;
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(sourceImage, 0, 0, w, h);
        const fullData = ctx.getImageData(0, 0, w, h);
        const bg = sampleSurroundingColor(fullData, w, h, bbox, 4);

        // Find the interior pixel with maximum Euclidean distance from background
        const startX = Math.max(0, Math.floor(bbox.x));
        const endX = Math.min(w - 1, Math.ceil(bbox.x + bbox.width));
        const startY = Math.max(0, Math.floor(bbox.y));
        const endY = Math.min(h - 1, Math.ceil(bbox.y + bbox.height));

        let bestDist = -1;
        let bestRgb = { r: 23, g: 23, b: 23 };
        const stepX = Math.max(1, Math.floor((endX - startX) / 12));
        const stepY = Math.max(1, Math.floor((endY - startY) / 12));

        for (let y = startY; y <= endY; y += stepY) {
          for (let x = startX; x <= endX; x += stepX) {
            const idx = (y * w + x) * 4;
            const dr = fullData.data[idx] - bg.r;
            const dg = fullData.data[idx + 1] - bg.g;
            const db = fullData.data[idx + 2] - bg.b;
            const dist = dr * dr + dg * dg + db * db;
            if (dist > bestDist) {
              bestDist = dist;
              bestRgb = {
                r: fullData.data[idx],
                g: fullData.data[idx + 1],
                b: fullData.data[idx + 2],
              };
            }
          }
        }

        if (bestDist > 400) {
          suggestedColor = rgbToHex(bestRgb.r, bestRgb.g, bestRgb.b);
        }
      }
    } catch {
      // Fallback to default dark ink if canvas read fails
    }
  }

  return {
    fontFamily: isAllCaps ? 'Arial, Helvetica, sans-serif' : 'Inter, system-ui, sans-serif',
    fontSize: estimatedSize,
    fontWeight: estimatedWeight,
    color: suggestedColor,
  };
}
