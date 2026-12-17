import { useState } from 'react';
import { useImageUpload } from '../hooks/useImageUpload.js';
import { useOCR } from '../hooks/useOCR.js';
import { EditorToolbar } from '../components/editor/EditorToolbar.jsx';
import { EditorLeftPanel } from '../components/editor/EditorLeftPanel.jsx';
import { EditorCanvas } from '../components/editor/EditorCanvas.jsx';
import { EditorRightPanel } from '../components/editor/EditorRightPanel.jsx';

const ZOOM_STEP = 25;
const MIN_ZOOM = 25;
const MAX_ZOOM = 200;

export function EditorPage() {
  const {
    imageData,
    error: uploadError,
    isDragging,
    setIsDragging,
    handleFile,
    clearImage,
    clearError: clearUploadError,
  } = useImageUpload();

  const ocr = useOCR();
  const [zoom, setZoom] = useState(100);

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(MAX_ZOOM, prev + ZOOM_STEP));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(MIN_ZOOM, prev - ZOOM_STEP));
  };

  const handleResetView = () => {
    setZoom(100);
  };

  const handleFileSelect = async (file) => {
    const ok = await handleFile(file);
    if (ok) {
      ocr.resetOcr();
      setZoom(100);
    }
    return ok;
  };

  const handleClear = () => {
    ocr.resetOcr();
    clearImage();
    setZoom(100);
  };

  const handleDetectText = () => {
    if (imageData) {
      ocr.detectText(imageData);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 lg:h-screen lg:overflow-hidden">
      <EditorToolbar
        hasImage={Boolean(imageData)}
        zoom={zoom}
        onZoomIn={handleZoomIn}
        onZoomOut={handleZoomOut}
        onResetView={handleResetView}
      />

      <div className="flex flex-1 flex-col lg:flex-row lg:overflow-hidden">
        <EditorLeftPanel
          imageData={imageData}
          uploadError={uploadError}
          isDragging={isDragging}
          onDragStateChange={setIsDragging}
          onFileSelect={handleFileSelect}
          onClearImage={handleClear}
          onClearUploadError={clearUploadError}
          ocrState={ocr}
          onDetectText={handleDetectText}
          onLanguageChange={ocr.setLanguage}
          onPreprocessChange={ocr.setPreprocessEnabled}
        />

        <EditorCanvas
          imageData={imageData}
          zoom={zoom}
          regions={ocr.regions}
          selectedRegionId={ocr.selectedRegionId}
          onSelectRegion={ocr.selectRegion}
        />

        <EditorRightPanel
          hasImage={Boolean(imageData)}
          ocrStatus={ocr.status}
          regions={ocr.regions}
          selectedRegionId={ocr.selectedRegionId}
          selectedRegion={ocr.selectedRegion}
          onSelectRegion={ocr.selectRegion}
          onUpdateRegionText={ocr.updateRegionText}
          onDeleteRegion={ocr.deleteRegion}
        />
      </div>
    </div>
  );
}
