import { reconstructRegionBackground } from './backgroundReconstruction.js';

/**
 * Wrap text into lines that fit within maxWidth on the given 2D canvas context.
 */
function wrapTextLines(ctx, text, maxWidth) {
  if (!text) return [''];
  const paragraphs = text.split('\n');
  const lines = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }

    let currentLine = words[0];
    for (let i = 1; i < words.length; i += 1) {
      const candidate = `${currentLine} ${words[i]}`;
      const metrics = ctx.measureText(candidate);
      if (metrics.width <= maxWidth || maxWidth <= 0) {
        currentLine = candidate;
      } else {
        lines.push(currentLine);
        currentLine = words[i];
      }
    }
    lines.push(currentLine);
  }

  return lines;
}

/**
 * Render a single replacement text region onto the canvas with wrapping,
 * alignment, letter spacing, line height, opacity, and rotation.
 */
function drawReplacementText(ctx, imgWidth, imgHeight, region, edit) {
  const rep = edit?.replacement;
  if (!rep || !rep.enabled || !rep.text) return;

  const { bbox } = region;
  const offsetX = (rep.offsetNormX || 0) * imgWidth;
  const offsetY = (rep.offsetNormY || 0) * imgHeight;

  const targetX = Math.max(0, Math.min(imgWidth - 4, bbox.x + offsetX));
  const targetY = Math.max(0, Math.min(imgHeight - 4, bbox.y + offsetY));
  const targetW = Math.max(16, (rep.boxWidthScale || 1) * bbox.width);
  const targetH = Math.max(12, bbox.height);

  const fontSize = Math.max(8, Number(rep.fontSize) || Math.round(bbox.height * 0.78));
  const fontWeight = rep.fontWeight || '500';
  const fontFamily = rep.fontFamily || 'Inter, system-ui, sans-serif';
  const lineHeight = Math.max(0.8, Number(rep.lineHeight) || 1.2);
  const letterSpacing = Number(rep.letterSpacing) || 0;
  const opacity = Math.max(0.05, Math.min(1, Number(rep.opacity ?? 1)));
  const rotationDeg = Number(rep.rotation) || 0;
  const align = rep.align || 'left';
  const verticalAlign = rep.verticalAlign || 'middle';

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = rep.color || '#171717';
  ctx.font = `${fontWeight} ${fontSize}px ${fontFamily}`;
  if ('letterSpacing' in ctx) {
    ctx.letterSpacing = `${letterSpacing}px`;
  }

  const lines = wrapTextLines(ctx, rep.text, targetW);
  const lineHeightPx = fontSize * lineHeight;
  const totalTextHeight = lines.length * lineHeightPx;

  const centerX = targetX + targetW / 2;
  const centerY = targetY + targetH / 2;

  ctx.translate(centerX, centerY);
  if (rotationDeg !== 0) {
    ctx.rotate((rotationDeg * Math.PI) / 180);
  }

  ctx.textAlign = align;
  ctx.textBaseline = 'top';

  let anchorX = -targetW / 2;
  if (align === 'center') anchorX = 0;
  if (align === 'right') anchorX = targetW / 2;

  let startY = -targetH / 2;
  if (verticalAlign === 'middle') {
    startY = -totalTextHeight / 2;
  } else if (verticalAlign === 'bottom') {
    startY = targetH / 2 - totalTextHeight;
  }

  lines.forEach((line, idx) => {
    const drawY = startY + idx * lineHeightPx;
    ctx.fillText(line, anchorX, drawY);
  });

  ctx.restore();
}

/**
 * Draw manual cleanup brush strokes onto the working canvas.
 */
function drawCleanupStrokes(ctx, imgWidth, imgHeight, strokes = []) {
  for (const stroke of strokes) {
    if (!stroke?.points?.length) continue;
    ctx.save();
    ctx.strokeStyle = stroke.color || '#ffffff';
    ctx.fillStyle = stroke.color || '#ffffff';
    ctx.lineWidth = Math.max(2, (stroke.normSize || 0.02) * imgWidth);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.globalAlpha = stroke.opacity ?? 1;

    if (stroke.points.length === 1) {
      const pt = stroke.points[0];
      ctx.beginPath();
      ctx.arc(pt.normX * imgWidth, pt.normY * imgHeight, ctx.lineWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].normX * imgWidth, stroke.points[0].normY * imgHeight);
      for (let i = 1; i < stroke.points.length; i += 1) {
        ctx.lineTo(stroke.points[i].normX * imgWidth, stroke.points[i].normY * imgHeight);
      }
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * Reproducibly render the full-resolution working image (original + background
 * cleanup + manual brush strokes) and final preview (+ replacement text) onto
 * targetCanvas from the untouched originalImage.
 */
export function renderCompositeCanvas({
  targetCanvas,
  originalImage,
  sourceImageData = null,
  regions = [],
  regionEdits = {},
  cleanupStrokes = [],
}) {
  if (!targetCanvas || !originalImage) return null;

  const width = originalImage.naturalWidth || originalImage.width;
  const height = originalImage.naturalHeight || originalImage.height;
  if (!width || !height) return null;

  if (targetCanvas.width !== width) targetCanvas.width = width;
  if (targetCanvas.height !== height) targetCanvas.height = height;

  const ctx = targetCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  // Stage A: Original untouched image
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(originalImage, 0, 0, width, height);

  // Stage B: Working image (background cleanup + manual brush strokes)
  const hasAnyCleanup = regions.some(
    (r) => regionEdits[r.id]?.cleanup?.mode && regionEdits[r.id]?.cleanup?.mode !== 'none'
  );

  if (hasAnyCleanup) {
    const originalData = sourceImageData || ctx.getImageData(0, 0, width, height);
    for (const region of regions) {
      const cleanup = regionEdits[region.id]?.cleanup;
      if (cleanup && cleanup.mode !== 'none') {
        reconstructRegionBackground(ctx, originalData, width, height, region.bbox, cleanup);
      }
    }
  }

  if (cleanupStrokes.length > 0) {
    drawCleanupStrokes(ctx, width, height, cleanupStrokes);
  }

  // Stage C: Final preview (render replacement text layers)
  for (const region of regions) {
    const edit = regionEdits[region.id];
    if (edit?.replacement?.enabled) {
      drawReplacementText(ctx, width, height, region, edit);
    }
  }

  return { width, height };
}

/**
 * Convert a rendered canvas to a PNG Blob.
 */
export function canvasToPngBlob(canvas) {
  return new Promise((resolve, reject) => {
    if (!canvas || !canvas.width || !canvas.height) {
      reject(new Error('No valid canvas available to export.'));
      return;
    }

    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error('Failed to encode PNG image from canvas.'));
        return;
      }
      resolve(blob);
    }, 'image/png');
  });
}

/**
 * Trigger a browser download for a PNG Blob or canvas.
 */
export async function exportCanvasAsPng(canvas, filename = 'pixelpatch-edited.png') {
  const blob = await canvasToPngBlob(canvas);
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { width: canvas.width, height: canvas.height, size: blob.size, blob };
}
