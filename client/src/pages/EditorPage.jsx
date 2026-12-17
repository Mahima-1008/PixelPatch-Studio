import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import { useImageUpload } from '../hooks/useImageUpload.js';
import { useOCR } from '../hooks/useOCR.js';
import { useEditorHistory } from '../hooks/useEditorHistory.js';
import { useProjectAutosave } from '../hooks/useProjectAutosave.js';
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
import {
  extractApiError,
  projectApi,
  resolveAssetUrl,
  uploadApi,
} from '../services/api.js';

const ZOOM_STEP = 25;
const MIN_ZOOM = 25;
const MAX_ZOOM = 200;

export function EditorPage() {
  const { projectId: routeProjectId } = useParams();
  const navigate = useNavigate();

  const {
    imageData,
    error: uploadError,
    isDragging,
    setIsDragging,
    handleFile,
    clearImage,
    clearError: clearUploadError,
    setExternalImage,
  } = useImageUpload();

  const ocr = useOCR();
  const history = useEditorHistory();

  const [projectId, setProjectId] = useState(routeProjectId || null);
  const [projectName, setProjectName] = useState('Untitled Project');
  const [projectStatus, setProjectStatus] = useState('draft');
  const [isLoadingProject, setIsLoadingProject] = useState(false);
  const [backendError, setBackendError] = useState(null);

  const [loadedImage, setLoadedImage] = useState(null);
  const [zoom, setZoom] = useState(100);
  const [compareMode, setCompareMode] = useState('edited');
  const [toolMode, setToolMode] = useState('select');
  const [brushSize, setBrushSize] = useState(18);
  const [brushColor, setBrushColor] = useState('#ffffff');
  const [brushAutoSample, setBrushAutoSample] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState(null);
  const [successNotice, setSuccessNotice] = useState(null);

  const autosave = useProjectAutosave({
    projectId,
    projectName,
    ocrResults: ocr.regions,
    editState: history.present,
    status: projectStatus,
    enabled: Boolean(projectId) && !isLoadingProject,
  });

  // Warn before closing/reloading while a save is actively in flight
  useEffect(() => {
    const handleBeforeUnload = (event) => {
      if (autosave.saveStatus === 'saving') {
        event.preventDefault();
        event.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [autosave.saveStatus]);

  // Auto-dismiss transient success notifications
  useEffect(() => {
    if (!successNotice) return undefined;
    const timer = setTimeout(() => setSuccessNotice(null), 3500);
    return () => clearTimeout(timer);
  }, [successNotice]);

  // Load existing project when navigating to /editor/:projectId
  useEffect(() => {
    if (!routeProjectId) {
      setProjectId(null);
      return;
    }

    let cancelled = false;
    setIsLoadingProject(true);
    setBackendError(null);

    projectApi
      .getById(routeProjectId)
      .then((project) => {
        if (cancelled) return;
        setProjectId(project._id);
        setProjectName(project.name || 'Untitled Project');
        setProjectStatus(project.status || 'draft');

        setExternalImage({
          name: project.name || 'Project Image',
          previewUrl: resolveAssetUrl(project.originalImageUrl),
          width: project.imageWidth,
          height: project.imageHeight,
        });

        ocr.hydrateRegions(project.ocrResults || []);
        history.hydrateState(project.editState);
        autosave.markClean();
      })
      .catch((err) => {
        if (cancelled) return;
        setBackendError(extractApiError(err, 'Failed to load project.'));
      })
      .finally(() => {
        if (!cancelled) setIsLoadingProject(false);
      });

    return () => {
      cancelled = true;
    };
  }, [routeProjectId]);

  // Decode original image into HTMLImageElement (with crossOrigin for canvas)
  useEffect(() => {
    if (!imageData?.previewUrl) {
      setLoadedImage(null);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (!cancelled) setLoadedImage(img);
    };
    img.onerror = () => {
      if (!cancelled) {
        setLoadedImage(null);
        setBackendError('Unable to load project image from server.');
      }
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

      setProjectStatus((prev) => (prev === 'exported' ? 'exported' : 'edited'));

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

      setProjectStatus((prev) => (prev === 'exported' ? 'exported' : 'edited'));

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
      setProjectStatus((prev) => (prev === 'exported' ? 'exported' : 'edited'));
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
    if (!ok) return false;

    ocr.resetOcr();
    history.resetHistory();
    setZoom(100);
    setCompareMode('edited');
    setToolMode('select');
    setExportError(null);
    setBackendError(null);

    const derivedName =
      file.name.replace(/\.[^/.]+$/, '').slice(0, 80) || 'Untitled Project';
    setProjectName(derivedName);
    setProjectStatus('draft');

    // Read dimensions for project creation and upload original to backend
    try {
      const tempUrl = URL.createObjectURL(file);
      const dims = await new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
        img.onerror = reject;
        img.src = tempUrl;
      });
      URL.revokeObjectURL(tempUrl);

      const uploaded = await uploadApi.uploadOriginal(file);
      const created = await projectApi.create({
        name: derivedName,
        originalImageUrl: uploaded.url,
        imageWidth: dims.width,
        imageHeight: dims.height,
        status: 'draft',
      });

      setProjectId(created._id);
      autosave.markClean();
      navigate(`/editor/${created._id}`, { replace: true });
    } catch (err) {
      setBackendError(
        extractApiError(
          err,
          'Image loaded locally, but failed to persist project to server.'
        )
      );
    }

    return true;
  };

  const handleClear = () => {
    ocr.resetOcr();
    history.resetHistory();
    clearImage();
    setProjectId(null);
    setProjectName('Untitled Project');
    setProjectStatus('draft');
    setZoom(100);
    setCompareMode('edited');
    setToolMode('select');
    setExportError(null);
    setBackendError(null);
    if (routeProjectId) {
      navigate('/editor', { replace: true });
    }
  };

  const handleDetectText = async () => {
    if (!imageData) return;
    const result = await ocr.detectText(imageData);
    if (result?.success) {
      setProjectStatus('ocr_completed');
    }
  };

  const handleManualSave = async () => {
    const saved = await autosave.saveNow();
    if (saved) {
      setSuccessNotice('Project saved to MongoDB.');
    }
  };

  const handleExport = async () => {
    if (!loadedImage || !imageData) return;
    setIsExporting(true);
    setExportError(null);
    setSuccessNotice(null);

    try {
      const exportCanvas = document.createElement('canvas');
      renderCompositeCanvas({
        targetCanvas: exportCanvas,
        originalImage: loadedImage,
        regions: ocr.regions,
        regionEdits: history.present.regionEdits,
        cleanupStrokes: history.present.cleanupStrokes,
      });

      const baseName = projectName.replace(/[^a-z0-9-_]/gi, '_') || 'pixelpatch';
      const filename = `${baseName}-edited.png`;
      const { blob } = await exportCanvasAsPng(exportCanvas, filename);

      if (projectId) {
        const updated = await projectApi.exportProject(projectId, blob, filename);
        setProjectStatus(updated.status || 'exported');
      }
      setSuccessNotice(`Exported ${filename} (${loadedImage.naturalWidth}×${loadedImage.naturalHeight}).`);
    } catch (err) {
      setExportError(extractApiError(err, 'Failed to export PNG image.'));
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 lg:h-screen lg:overflow-hidden">
      <EditorToolbar
        hasImage={Boolean(imageData)}
        projectId={projectId}
        projectName={projectName}
        saveStatus={autosave.saveStatus}
        saveError={autosave.saveError}
        zoom={zoom}
        canUndo={history.canUndo}
        canRedo={history.canRedo}
        compareMode={compareMode}
        isExporting={isExporting}
        onProjectNameChange={setProjectName}
        onManualSave={handleManualSave}
        onUndo={history.undo}
        onRedo={history.redo}
        onZoomIn={() => setZoom((prev) => Math.min(MAX_ZOOM, prev + ZOOM_STEP))}
        onZoomOut={() => setZoom((prev) => Math.max(MIN_ZOOM, prev - ZOOM_STEP))}
        onResetView={() => setZoom(100)}
        onCompareModeChange={setCompareMode}
        onExport={handleExport}
      />

      {successNotice && (
        <div
          role="status"
          className="flex items-center justify-between gap-2 border-b border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-800"
        >
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{successNotice}</span>
          </span>
          <button
            type="button"
            onClick={() => setSuccessNotice(null)}
            className="rounded p-0.5 hover:bg-emerald-100"
            aria-label="Dismiss notification"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {(exportError || backendError) && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 border-b border-red-200 bg-red-50 px-4 py-2 text-xs text-red-700"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{exportError || backendError}</span>
          </span>
          <button
            type="button"
            onClick={() => {
              setExportError(null);
              setBackendError(null);
            }}
            className="rounded p-0.5 hover:bg-red-100"
            aria-label="Dismiss error"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {isLoadingProject ? (
        <div className="flex flex-1 items-center justify-center p-12">
          <div className="flex items-center gap-2.5 text-sm text-neutral-600">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Loading project...</span>
          </div>
        </div>
      ) : (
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
      )}
    </div>
  );
}
