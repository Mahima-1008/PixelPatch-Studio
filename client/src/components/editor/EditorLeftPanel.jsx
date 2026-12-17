import { HelpCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ImageUploadCard } from './ImageUploadCard.jsx';
import { OCRControls } from './OCRControls.jsx';
import { DetectedTextList } from './DetectedTextList.jsx';
import { StatusBadge } from '../common/StatusBadge.jsx';

export function EditorLeftPanel({
  imageData,
  uploadError,
  isDragging,
  onDragStateChange,
  onFileSelect,
  onClearImage,
  onClearUploadError,
  ocrState,
  onDetectText,
  onLanguageChange,
  onPreprocessChange,
  onSelectRegion,
  onUpdateRegionText,
  onDeleteRegion,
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
            error={uploadError}
            isDragging={isDragging}
            onDragStateChange={onDragStateChange}
            onFileSelect={onFileSelect}
            onClearImage={onClearImage}
            onClearError={onClearUploadError}
          />
        </section>

        {/* OCR Tools Section */}
        <section className="space-y-3 border-t border-neutral-200 pt-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              OCR Detection
            </h2>
            <StatusBadge tone="info">Tesseract.js</StatusBadge>
          </div>

          <OCRControls
            hasImage={Boolean(imageData)}
            isProcessing={ocrState.isProcessing}
            status={ocrState.status}
            progress={ocrState.progress}
            statusMessage={ocrState.statusMessage}
            regionCount={ocrState.regions.length}
            error={ocrState.error}
            language={ocrState.language}
            preprocessEnabled={ocrState.preprocessEnabled}
            onLanguageChange={onLanguageChange}
            onPreprocessChange={onPreprocessChange}
            onDetectText={onDetectText}
          />
        </section>

        {/* Detected Text Regions */}
        <div className="border-t border-neutral-200 pt-5">
          <DetectedTextList
            hasImage={Boolean(imageData)}
            ocrStatus={ocrState.status}
            regions={ocrState.regions}
            selectedRegionId={ocrState.selectedRegionId}
            onSelectRegion={onSelectRegion}
            onUpdateRegionText={onUpdateRegionText}
            onDeleteRegion={onDeleteRegion}
          />
        </div>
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
