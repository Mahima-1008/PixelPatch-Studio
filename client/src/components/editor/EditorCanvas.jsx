import { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { EmptyState } from '../common/EmptyState.jsx';
import { BoundingBoxOverlay } from './BoundingBoxOverlay.jsx';
import { renderCompositeCanvas } from '../../utils/canvasRenderer.js';
import { sampleColorNearPoint } from '../../utils/backgroundReconstruction.js';

export function EditorCanvas({
  imageData,
  loadedImage,
  zoom,
  regions = [],
  regionEdits = {},
  cleanupStrokes = [],
  selectedRegionId,
  compareMode = 'edited', // 'edited' | 'original' | 'split'
  toolMode = 'select', // 'select' | 'brush'
  brushSize = 18,
  brushColor = '#ffffff',
  brushAutoSample = true,
  onSelectRegion,
  onMoveRegion,
  onAddCleanupStroke,
}) {
  const displayCanvasRef = useRef(null);
  const sourceImageDataRef = useRef({ image: null, data: null, width: 0, height: 0 });
  const [activeStroke, setActiveStroke] = useState(null);

  // Cache original ImageData once per decoded image to avoid repeated getImageData readbacks
  useEffect(() => {
    if (!loadedImage) {
      sourceImageDataRef.current = { image: null, data: null, width: 0, height: 0 };
      return;
    }
    const w = loadedImage.naturalWidth || loadedImage.width;
    const h = loadedImage.naturalHeight || loadedImage.height;
    if (!w || !h) return;

    try {
      const offscreen = document.createElement('canvas');
      offscreen.width = w;
      offscreen.height = h;
      const ctx = offscreen.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(loadedImage, 0, 0, w, h);
        sourceImageDataRef.current = {
          image: loadedImage,
          data: ctx.getImageData(0, 0, w, h),
          width: w,
          height: h,
        };
      }
    } catch {
      sourceImageDataRef.current = { image: loadedImage, data: null, width: w, height: h };
    }
  }, [loadedImage]);

  useEffect(() => {
    if (!loadedImage || !displayCanvasRef.current) return;
    const strokesToRender = activeStroke
      ? [...cleanupStrokes, activeStroke]
      : cleanupStrokes;

    const cachedData =
      sourceImageDataRef.current.image === loadedImage
        ? sourceImageDataRef.current.data
        : null;

    renderCompositeCanvas({
      targetCanvas: displayCanvasRef.current,
      originalImage: loadedImage,
      sourceImageData: cachedData,
      regions,
      regionEdits,
      cleanupStrokes: strokesToRender,
    });
  }, [loadedImage, regions, regionEdits, cleanupStrokes, activeStroke]);

  const getNormalizedCoords = (clientX, clientY) => {
    const rect = displayCanvasRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return null;
    return {
      normX: Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)),
      normY: Math.max(0, Math.min(1, (clientY - rect.top) / rect.height)),
    };
  };

  const resolveBrushColor = (normX, normY) => {
    const cached = sourceImageDataRef.current;
    if (!brushAutoSample || !cached?.data) return brushColor;
    const c = sampleColorNearPoint(
      cached.data,
      cached.width,
      cached.height,
      Math.round(normX * cached.width),
      Math.round(normY * cached.height),
      8
    );
    return `rgb(${c.r}, ${c.g}, ${c.b})`;
  };

  const handleBrushDown = (event) => {
    if (toolMode !== 'brush' || compareMode === 'original' || !imageData) return;
    const pt = getNormalizedCoords(event.clientX, event.clientY);
    if (!pt) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    const strokeColor = resolveBrushColor(pt.normX, pt.normY);
    const normSize = brushSize / Math.max(1, imageData.width);

    setActiveStroke({
      id: `stroke-${Date.now()}`,
      points: [pt],
      normSize,
      color: strokeColor,
      opacity: 1,
    });
  };

  const handleBrushMove = (event) => {
    if (!activeStroke) return;
    const pt = getNormalizedCoords(event.clientX, event.clientY);
    if (!pt) return;
    setActiveStroke((prev) =>
      prev ? { ...prev, points: [...prev.points, pt] } : null
    );
  };

  const handleBrushUp = (event) => {
    if (!activeStroke) return;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Ignore
    }
    onAddCleanupStroke?.(activeStroke);
    setActiveStroke(null);
  };

  if (!imageData) {
    return (
      <main className="canvas-checkerboard relative flex min-h-[360px] flex-1 items-center justify-center overflow-auto p-6 sm:p-10">
        <EmptyState
          icon={ImageIcon}
          title="No image loaded"
          description="Upload a JPG, JPEG, PNG, or WebP image from the left panel to run OCR and replace text."
          className="max-w-md shadow-2xs"
        />
      </main>
    );
  }

  return (
    <main className="canvas-checkerboard relative flex min-h-[360px] flex-1 items-center justify-center overflow-auto p-6 sm:p-10">
      {compareMode === 'split' ? (
        <div
          className="flex flex-col items-center gap-4 transition-transform duration-150 ease-out sm:flex-row"
          style={{
            transform: `scale(${zoom / 100})`,
            transformOrigin: 'center center',
          }}
        >
          <div className="space-y-1.5 text-center">
            <span className="inline-block rounded bg-neutral-900/80 px-2 py-0.5 text-[10px] font-medium text-white">
              Original
            </span>
            <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
              <img
                src={imageData.previewUrl}
                alt={`Original ${imageData.name}`}
                className="block max-h-[62vh] max-w-[40vw] w-auto h-auto object-contain select-none"
                draggable={false}
              />
            </div>
          </div>

          <div className="space-y-1.5 text-center">
            <span className="inline-block rounded bg-sky-600 px-2 py-0.5 text-[10px] font-medium text-white">
              Edited
            </span>
            <div className="relative inline-block overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm">
              <canvas
                ref={displayCanvasRef}
                className="block max-h-[62vh] max-w-[40vw] w-auto h-auto object-contain select-none"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="flex items-center justify-center">
          <div
            className="relative inline-block overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm transition-transform duration-150 ease-out"
            style={{
              transform: `scale(${zoom / 100})`,
              transformOrigin: 'center center',
            }}
          >
            {compareMode === 'original' ? (
              <img
                src={imageData.previewUrl}
                alt={`Original ${imageData.name}`}
                className="block max-h-[70vh] max-w-full w-auto h-auto object-contain select-none"
                draggable={false}
              />
            ) : (
              <>
                <canvas
                  ref={displayCanvasRef}
                  onPointerDown={handleBrushDown}
                  onPointerMove={handleBrushMove}
                  onPointerUp={handleBrushUp}
                  className={`block max-h-[70vh] max-w-full w-auto h-auto object-contain select-none ${
                    toolMode === 'brush' ? 'cursor-crosshair' : ''
                  }`}
                />
                <BoundingBoxOverlay
                  imageWidth={imageData.width}
                  imageHeight={imageData.height}
                  regions={regions}
                  regionEdits={regionEdits}
                  selectedRegionId={selectedRegionId}
                  onSelectRegion={onSelectRegion}
                  onMoveRegion={onMoveRegion}
                  disabled={toolMode === 'brush'}
                />
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
