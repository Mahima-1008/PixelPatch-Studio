import { TextReplacementControls } from './TextReplacementControls.jsx';
import { BackgroundCleanupControls } from './BackgroundCleanupControls.jsx';

export function EditorRightPanel({
  hasImage,
  selectedRegion,
  regionEdit,
  toolMode,
  brushSize,
  brushColor,
  brushAutoSample,
  brushStrokeCount,
  onToolModeChange,
  onUpdateReplacement,
  onUpdateCleanup,
  onApplyFontSuggestion,
  onDeselectRegion,
  onBrushSizeChange,
  onBrushColorChange,
  onBrushAutoSampleChange,
  onClearBrushStrokes,
}) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-t border-neutral-200 bg-white lg:w-80 lg:border-t-0 lg:border-l">
      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        <TextReplacementControls
          selectedRegion={selectedRegion}
          regionEdit={regionEdit}
          onUpdateReplacement={onUpdateReplacement}
          onApplyFontSuggestion={onApplyFontSuggestion}
          onDeselectRegion={onDeselectRegion}
        />

        <BackgroundCleanupControls
          hasImage={hasImage}
          selectedRegion={selectedRegion}
          regionEdit={regionEdit}
          toolMode={toolMode}
          brushSize={brushSize}
          brushColor={brushColor}
          brushAutoSample={brushAutoSample}
          brushStrokeCount={brushStrokeCount}
          onToolModeChange={onToolModeChange}
          onUpdateCleanup={onUpdateCleanup}
          onBrushSizeChange={onBrushSizeChange}
          onBrushColorChange={onBrushColorChange}
          onBrushAutoSampleChange={onBrushAutoSampleChange}
          onClearBrushStrokes={onClearBrushStrokes}
        />
      </div>
    </aside>
  );
}
