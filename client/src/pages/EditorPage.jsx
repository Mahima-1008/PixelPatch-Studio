import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { useImageUpload } from '../hooks/useImageUpload.js';
import { useOCR } from '../hooks/useOCR.js';
import { useEditorHistory } from '../hooks/useEditorHistory.js';
import { EditorToolbar } from '../components/editor/EditorToolbar.jsx';
import { EditorLeftPanel } from '../components/editor/EditorLeftPanel.jsx';
import { EditorCanvas } from '../components/editor/EditorCanvas.jsx';
import { EditorRightPanel } from '../components/editor/EditorRightPanel.jsx';
import {
  createDefaultRegionEdit,
  suggestFontSettings,
} from '../utils/fontMatching.js';
import {
  exportCanvasAsPng,
  renderCompositeCanvas,
} from '../utils/canvasRenderer.js';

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
  const history = useEditorHistory();

  const [loadedImage, setLoadedImage] = useState(null);
  const [zoom, setZoom] = useState(100);
  const [compareMode, setCompareMode] = useState('edited');
  const [toolMode, setToolMode] = useState('select');
  const [brushSize, setBrushSize] = useState(18);
  const [brushColor, setBrushColor] = useState('#ffffff');
  const [brushAutoSample, setBrushAutoSample] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState(null);

  // Decode original image once when previewUrl changes
  useEffect(() => {
    if (!imageData?.previewUrl) {
      setLoadedImage(null);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setLoadedImage(img);
    };
    img.onerror = () => {
      if (!cancelled) setLoadedImage(null);
    };
    img.src = imageData.previewUrl;

    return () => {
      cancelled = true;
    };
  }, [imageData?.previewUrl]);

  const getRegionEdit = useCallback(
    (region) => {
      if (!region) return null;
      return history.present.regionEdits[region.id] || createDefaultRegionEdit(region);
    },
    [history.present.regionEdits]
  );

  const selectedRegionEdit = getRegionEdit(ocr.selectedRegion);

  const updateSelectedRegionSection = useCallback(
    (section, patch) => {
      const region = ocr.selectedRegion;
      if (!region) return;

      history.commit((prev) => {
        const current = prev.regionEdits[region.id] || createDefaultRegionEdit(region);
        return {
          ...prev,
          regionEdits: {
            ...prev.regionEdits,
            [region.id]: {
              ...current,
              [section]: {
                ...current[section],
                ...patch,
              },
            },
          },
        };
      });
    },
    [ocr.selectedRegion, history]
  );

  const handleMoveRegion = useCallback(
    (regionId, offsetNormX, offsetNormY) => {
      const region = ocr.regions.find((r) => r.id === regionId);
      if (!region) return;

      history.commit((prev) => {
        const current = prev.regionEdits[regionId] || createDefaultRegionEdit(region);
        return {
          ...prev,
          regionEdits: {
            ...prev.regionEdits,
            [regionId]: {
              ...current,
              replacement: {
                ...current.replacement,
                offsetNormX,
                offsetNormY,
              },
            },
          },
        };
      });
    },
    [ocr.regions, history]
  );

  const handleApplyFontSuggestion = useCallback(() => {
    const region = ocr.selectedRegion;
    if (!region) return;
    const suggestion = suggestFontSettings(region, loadedImage);
    if (suggestion) {
      updateSelectedRegionSection('replacement', suggestion);
    }
  }, [ocr.selectedRegion, loadedImage, updateSelectedRegionSection]);

  const handleAddCleanupStroke = useCallback(
    (stroke) => {
      history.commit((prev) => ({
        ...prev,
        cleanupStrokes: [...prev.cleanupStrokes, stroke],
      }));
    },
    [history]
  );

  const handleClearBrushStrokes = useCallback(() => {
    if (history.present.cleanupStrokes.length === 0) return;
    history.commit((prev) => ({
      ...prev,
      cleanupStrokes: [],
    }));
  }, [history]);

  const handleFileSelect = async (file) => {
    const ok = await handleFile(file);
    if (ok) {
      ocr.resetOcr();
      history.resetHistory();
      setZoom(100);
      setCompareMode('edited');
      setToolMode('select');
      setExportError(null);
    }
    return ok;
  };

  const handleClear = () => {
    ocr.resetOcr();
    history.resetHistory();
    clearImage();
    setZoom(100);
    setCompareMode('edited');
    setToolMode('select');
    setExportError(null);
  };

  const handleDetectText = () => {
    if (imageData) {
      ocr.detectText(imageData);
    }
  };

  const handleExport = async () => {
    if (!loadedImage || !imageData) return;
    setIsExporting(true);
    setExportError(null);

    try {
      const exportCanvas = document.createElement('canvas');
      renderCompositeCanvas({
        targetCanvas: exportCanvas,
        originalImage: loadedImage,
        regions: ocr.regions,
        regionEdits: history.present.regionEdits,
        cleanupStrokes: history.present.cleanupStrokes,
      });

      const baseName = imageData.name.replace(/\.[^/.]+$/, '') || 'pixelpatch';
      await exportCanvasAsPng(exportCanvas, `${baseName}-edited.png`);
    } catch (err) {
      setExportError(err?.message || 'Failed to export PNG image.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 lg:h-screen lg:overflow-hidden">
      <EditorToolbar
        hasImage={Boolean(imageData)}
        zoom={zoom}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        compareMode={compareMode}
        isExporting={isExporting}
        onUndo={history.undo}
        onRedo={history.redo}
        onZoomIn={() => setZoom((prev) => Math.min(MAX_ZOOM, prev + ZOOM_STEP))}
        onZoomOut={() => setZoom((prev) => Math.max(MIN_ZOOM, prev - ZOOM_STEP))}
        onResetView={() => setZoom(100)}
        onCompareModeChange={setCompareMode}
        onExport={handleExport}
      />

      {exportError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 border-b border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{exportError}</span>
          </span>
          <button
            type="button"
            onClick={() => setExportError(null)}
            className="rounded p-0.5 hover:bg-red-100"
            aria-label="Dismiss export error"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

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
          onSelectRegion={ocr.selectRegion}
          onUpdateRegionText={ocr.updateRegionText}
          onDeleteRegion={ocr.deleteRegion}
        />

        <EditorCanvas
          imageData={imageData}
          loadedImage={loadedImage}
          zoom={zoom}
          regions={ocr.regions}
          regionEdits={history.present.regionEdits}
          cleanupStrokes={history.present.cleanupStrokes}
          selectedRegionId={ocr.selectedRegionId}
          compareMode={compareMode}
          toolMode={toolMode}
          brushSize={brushSize}
          brushColor={brushColor}
          brushAutoSample={brushAutoSample}
          onSelectRegion={ocr.selectRegion}
          onMoveRegion={handleMoveRegion}
          onAddCleanupStroke={handleAddCleanupStroke}
        />

        <EditorRightPanel
          hasImage={Boolean(imageData)}
          selectedRegion={ocr.selectedRegion}
          regionEdit={selectedRegionEdit}
          toolMode={toolMode}
          brushSize={brushSize}
          brushColor={brushColor}
          brushAutoSample={brushAutoSample}
          brushStrokeCount={history.present.cleanupStrokes.length}
          onToolModeChange={setToolMode}
          onUpdateReplacement={(patch) => updateSelectedRegionSection('replacement', patch)}
          onUpdateCleanup={(patch) => updateSelectedRegionSection('cleanup', patch)}
          onApplyFontSuggestion={handleApplyFontSuggestion}
          onDeselectRegion={() => ocr.selectRegion(null)}
          onBrushSizeChange={setBrushSize}
          onBrushColorChange={setBrushColor}
          onBrushAutoSampleChange={setBrushAutoSample}
          onClearBrushStrokes={handleClearBrushStrokes}
        />
      </div>
    </div>
  );
}
