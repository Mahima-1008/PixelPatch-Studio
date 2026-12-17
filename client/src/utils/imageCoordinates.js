/**
 * Normalize a Tesseract pixel bounding box ({ x0, y0, x1, y1 }) into both
 * clamped pixel coordinates and [0..1] normalized coordinates relative to
 * the natural image dimensions.
 */
export function normalizeBBox(bbox, imageWidth, imageHeight) {
  const safeWidth = Math.max(1, imageWidth || 1);
  const safeHeight = Math.max(1, imageHeight || 1);

  const x0 = Math.max(0, Math.min(safeWidth, bbox?.x0 ?? 0));
  const y0 = Math.max(0, Math.min(safeHeight, bbox?.y0 ?? 0));
  const x1 = Math.max(x0, Math.min(safeWidth, bbox?.x1 ?? x0));
  const y1 = Math.max(y0, Math.min(safeHeight, bbox?.y1 ?? y0));

  const x = Math.round(x0);
  const y = Math.round(y0);
  const width = Math.max(1, Math.round(x1 - x0));
  const height = Math.max(1, Math.round(y1 - y0));

  return {
    x,
    y,
    width,
    height,
    normX: x0 / safeWidth,
    normY: y0 / safeHeight,
    normWidth: (x1 - x0) / safeWidth,
    normHeight: (y1 - y0) / safeHeight,
  };
}

/**
 * Extract word-level detected text regions with line context and normalized
 * bounding boxes from a Tesseract.js Page result.
 */
export function extractOcrRegions(pageData, imageWidth, imageHeight) {
  if (!pageData || !Array.isArray(pageData.blocks)) {
    return [];
  }

  const regions = [];
  let index = 0;

  for (const block of pageData.blocks) {
    const paragraphs = block?.paragraphs || [];
    for (const paragraph of paragraphs) {
      const lines = paragraph?.lines || [];
      for (const line of lines) {
        const lineText = (line?.text || '').trim();
        const words = line?.words || [];
        for (const word of words) {
          const text = (word?.text || '').trim();
          if (!text || !word?.bbox) continue;

          const rawWidth = (word.bbox.x1 ?? 0) - (word.bbox.x0 ?? 0);
          const rawHeight = (word.bbox.y1 ?? 0) - (word.bbox.y0 ?? 0);
          if (rawWidth <= 0 || rawHeight <= 0) continue;

          regions.push({
            id: `ocr-region-${index}`,
            originalText: text,
            correctedText: text,
            confidence: Math.round(Math.max(0, Math.min(100, word.confidence ?? 0))),
            lineText,
            bbox: normalizeBBox(word.bbox, imageWidth, imageHeight),
            isEdited: false,
          });
          index += 1;
        }
      }
    }
  }

  return regions;
}

/**
 * Optional offscreen canvas preprocessing (grayscale + contrast enhancement).
 * Never modifies the user's original uploaded image.
 */
export function preprocessImageForOcr(
  imageUrl,
  { grayscale = true, contrast = 1.3 } = {}
) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || img.width;
      canvas.height = img.naturalHeight || img.height;

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        reject(new Error('Unable to initialize 2D canvas for preprocessing.'));
        return;
      }

      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      for (let i = 0; i < data.length; i += 4) {
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];

        if (grayscale) {
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          r = lum;
          g = lum;
          b = lum;
        }

        if (contrast !== 1) {
          r = Math.min(255, Math.max(0, (r - 128) * contrast + 128));
          g = Math.min(255, Math.max(0, (g - 128) * contrast + 128));
          b = Math.min(255, Math.max(0, (b - 128) * contrast + 128));
        }

        data[i] = r;
        data[i + 1] = g;
        data[i + 2] = b;
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas);
    };

    img.onerror = () => {
      reject(new Error('Failed to load image for OCR preprocessing.'));
    };

    img.src = imageUrl;
  });
}
