import { useState } from 'react';
import { useImageUpload } from '../hooks/useImageUpload.js';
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
    error,
    isDragging,
    setIsDragging,
    handleFile,
    clearImage,
    clearError,
  } = useImageUpload();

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
      setZoom(100);
    }
    return ok;
  };

  const handleClear = () => {
    clearImage();
    setZoom(100);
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
          error={error}
          isDragging={isDragging}
          onDragStateChange={setIsDragging}
          onFileSelect={handleFileSelect}
          onClearImage={handleClear}
          onClearError={clearError}
        />

        <EditorCanvas imageData={imageData} zoom={zoom} />

        <EditorRightPanel hasImage={Boolean(imageData)} />
      </div>
    </div>
  );
}
