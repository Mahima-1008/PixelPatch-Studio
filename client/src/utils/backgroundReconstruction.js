/**
 * Compute median RGB color from a ring of pixels immediately outside a
 * target rectangle, avoiding pixels inside the text region itself.
 */
export function sampleSurroundingColor(
  imageData,
  imgWidth,
  imgHeight,
  rect,
  ringWidth = 4
) {
  const data = imageData.data;
  const rSamples = [];
  const gSamples = [];
  const bSamples = [];

  const minX = Math.max(0, Math.floor(rect.x - ringWidth));
  const maxX = Math.min(imgWidth - 1, Math.ceil(rect.x + rect.width + ringWidth));
  const minY = Math.max(0, Math.floor(rect.y - ringWidth));
  const maxY = Math.min(imgHeight - 1, Math.ceil(rect.y + rect.height + ringWidth));

  const innerMinX = Math.floor(rect.x);
  const innerMaxX = Math.ceil(rect.x + rect.width);
  const innerMinY = Math.floor(rect.y);
  const innerMaxY = Math.ceil(rect.y + rect.height);

  for (let y = minY; y <= maxY; y += 1) {
    for (let x = minX; x <= maxX; x += 1) {
      const insideTarget =
        x >= innerMinX && x < innerMaxX && y >= innerMinY && y < innerMaxY;
      if (insideTarget) continue;

      const idx = (y * imgWidth + x) * 4;
      rSamples.push(data[idx]);
      gSamples.push(data[idx + 1]);
      bSamples.push(data[idx + 2]);
    }
  }

  if (rSamples.length === 0) {
    return { r: 255, g: 255, b: 255 };
  }

  rSamples.sort((a, b) => a - b);
  gSamples.sort((a, b) => a - b);
  bSamples.sort((a, b) => a - b);
  const mid = Math.floor(rSamples.length / 2);

  return {
    r: rSamples[mid],
    g: gSamples[mid],
    b: bSamples[mid],
  };
}

/**
 * Sample a representative background color around a single point (used as the
 * default color for manual cleanup brush strokes).
 */
export function sampleColorNearPoint(imageData, imgWidth, imgHeight, cx, cy, radius = 6) {
  return sampleSurroundingColor(
    imageData,
    imgWidth,
    imgHeight,
    { x: cx - 1, y: cy - 1, width: 2, height: 2 },
    radius
  );
}

/**
 * Reconstruct a region's background using either solid median border fill
 * or inverse-distance weighted edge interpolation.
 */
export function reconstructRegionBackground(
  ctx,
  sourceImageData,
  imgWidth,
  imgHeight,
  bbox,
  { mode = 'solid', padding = 4 } = {}
) {
  if (!bbox || mode === 'none') return;

  const pad = Math.max(0, Math.round(padding));
  const rx = Math.max(0, Math.floor(bbox.x - pad));
  const ry = Math.max(0, Math.floor(bbox.y - pad));
  const rw = Math.min(imgWidth - rx, Math.ceil(bbox.width + pad * 2));
  const rh = Math.min(imgHeight - ry, Math.ceil(bbox.height + pad * 2));

  if (rw <= 0 || rh <= 0) return;

  if (mode === 'solid') {
    const color = sampleSurroundingColor(
      sourceImageData,
      imgWidth,
      imgHeight,
      { x: rx, y: ry, width: rw, height: rh },
      4
    );
    ctx.save();
    ctx.fillStyle = `rgb(${color.r}, ${color.g}, ${color.b})`;
    ctx.fillRect(rx, ry, rw, rh);
    ctx.restore();
    return;
  }

  if (mode === 'blend') {
    const src = sourceImageData.data;
    const patch = ctx.getImageData(rx, ry, rw, rh);
    const out = patch.data;

    const topY = Math.max(0, ry - 2);
    const bottomY = Math.min(imgHeight - 1, ry + rh + 1);
    const leftX = Math.max(0, rx - 2);
    const rightX = Math.min(imgWidth - 1, rx + rw + 1);

    for (let ly = 0; ly < rh; ly += 1) {
      const gy = ry + ly;
      const distTop = ly + 1;
      const distBottom = rh - ly;

      for (let lx = 0; lx < rw; lx += 1) {
        const gx = rx + lx;
        const distLeft = lx + 1;
        const distRight = rw - lx;

        const wTop = 1 / (distTop * distTop);
        const wBottom = 1 / (distBottom * distBottom);
        const wLeft = 1 / (distLeft * distLeft);
        const wRight = 1 / (distRight * distRight);
        const wSum = wTop + wBottom + wLeft + wRight;

        const iTop = (topY * imgWidth + gx) * 4;
        const iBottom = (bottomY * imgWidth + gx) * 4;
        const iLeft = (gy * imgWidth + leftX) * 4;
        const iRight = (gy * imgWidth + rightX) * 4;

        const r =
          (src[iTop] * wTop +
            src[iBottom] * wBottom +
            src[iLeft] * wLeft +
            src[iRight] * wRight) /
          wSum;
        const g =
          (src[iTop + 1] * wTop +
            src[iBottom + 1] * wBottom +
            src[iLeft + 1] * wLeft +
            src[iRight + 1] * wRight) /
          wSum;
        const b =
          (src[iTop + 2] * wTop +
            src[iBottom + 2] * wBottom +
            src[iLeft + 2] * wLeft +
            src[iRight + 2] * wRight) /
          wSum;

        const outIdx = (ly * rw + lx) * 4;
        out[outIdx] = Math.round(r);
        out[outIdx + 1] = Math.round(g);
        out[outIdx + 2] = Math.round(b);
        out[outIdx + 3] = 255;
      }
    }

    ctx.putImageData(patch, rx, ry);
  }
}
