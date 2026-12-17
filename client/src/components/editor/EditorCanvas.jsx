import { Image as ImageIcon } from 'lucide-react';
import { EmptyState } from '../common/EmptyState.jsx';
import { BoundingBoxOverlay } from './BoundingBoxOverlay.jsx';

export function EditorCanvas({
  imageData,
  zoom,
  regions = [],
  selectedRegionId,
  onSelectRegion,
}) {
  return (
    <main className="canvas-checkerboard relative flex min-h-[360px] flex-1 items-center justify-center overflow-auto p-6 sm:p-10">
      {!imageData ? (
        <EmptyState
          icon={ImageIcon}
          title="No image loaded"
          description="Upload a JPG, JPEG, PNG, or WebP image from the left panel to preview it and run OCR text detection."
          className="max-w-md shadow-2xs"
        />
      ) : (
        <div className="flex items-center justify-center">
          <div
            className="relative inline-block overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm transition-transform duration-150 ease-out"
            style={{
              transform: `scale(${zoom / 100})`,
              transformOrigin: 'center center',
            }}
          >
            <img
              src={imageData.previewUrl}
              alt={imageData.name}
              className="block max-h-[70vh] max-w-full w-auto h-auto object-contain select-none"
              draggable={false}
            />
            <BoundingBoxOverlay
              imageWidth={imageData.width}
              imageHeight={imageData.height}
              regions={regions}
              selectedRegionId={selectedRegionId}
              onSelectRegion={onSelectRegion}
            />
          </div>
        </div>
      )}
    </main>
  );
}
