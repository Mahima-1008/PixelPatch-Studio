import { ScanText, Layers, HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ImageUploadCard } from './ImageUploadCard.jsx';
import { StatusBadge } from '../common/StatusBadge.jsx';

export function EditorLeftPanel({
  imageData,
  error,
  isDragging,
  onDragStateChange,
  onFileSelect,
  onClearImage,
  onClearError,
}) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-b border-neutral-200 bg-white lg:w-72 lg:border-r lg:border-b-0">
      <div className="flex-1 space-y-6 overflow-y-auto p-4">
        {/* Source Image Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Source Image
            </h2>
            {imageData && <StatusBadge tone="success">Loaded</StatusBadge>}
          </div>
          <ImageUploadCard
            imageData={imageData}
            error={error}
            isDragging={isDragging}
            onDragStateChange={onDragStateChange}
            onFileSelect={onFileSelect}
            onClearImage={onClearImage}
            onClearError={onClearError}
          />
        </section>

        {/* Project Tools Section */}
        <section className="space-y-3 border-t border-neutral-200 pt-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Project Tools
            </h2>
            <StatusBadge tone="neutral">Phase 2</StatusBadge>
          </div>

          <button
            type="button"
            disabled
            title="OCR text detection will be enabled in Phase 2"
            className="flex w-full items-center justify-between rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2.5 text-left text-xs font-medium text-neutral-400 cursor-not-allowed"
          >
            <span className="flex items-center gap-2">
              <ScanText className="h-4 w-4" />
              <span>Detect Text (OCR)</span>
            </span>
          </button>

          <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-3">
            <div className="flex items-center gap-2 text-xs font-medium text-neutral-700">
              <Layers className="h-3.5 w-3.5 text-neutral-500" />
              <span>Detected Text Regions</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-neutral-500">
              {imageData
                ? 'Image preview is ready. OCR region detection will populate editable text layers here in Phase 2.'
                : 'Upload an image first to prepare the canvas for OCR text detection.'}
            </p>
          </div>
        </section>
      </div>

      <div className="border-t border-neutral-200 px-4 py-3">
        <Link
          to="/about"
          className="inline-flex items-center gap-1.5 text-xs text-neutral-500 transition-colors hover:text-neutral-900"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          <span>How PixelPatch works</span>
        </Link>
      </div>
    </aside>
  );
}
