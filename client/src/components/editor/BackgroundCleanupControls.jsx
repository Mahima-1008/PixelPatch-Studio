import { Paintbrush, MousePointer2, Eraser } from 'lucide-react';

export function BackgroundCleanupControls({
  hasImage,
  selectedRegion,
  regionEdit,
  toolMode,
  brushSize,
  brushColor,
  brushAutoSample,
  brushStrokeCount,
  onToolModeChange,
  onUpdateCleanup,
  onBrushSizeChange,
  onBrushColorChange,
  onBrushAutoSampleChange,
  onClearBrushStrokes,
}) {
  const cleanup = regionEdit?.cleanup || { mode: 'none', padding: 4 };

  return (
    <section className="space-y-4 border-t border-neutral-200 pt-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Background Cleanup
        </h2>
      </div>

      {/* Automatic Region Cleanup */}
      <div className="space-y-2.5">
        <label htmlFor="cleanup-mode" className="block text-xs font-medium text-neutral-700">
          Selected Region Removal
        </label>
        <select
          id="cleanup-mode"
          disabled={!selectedRegion}
          value={cleanup.mode}
          onChange={(e) => onUpdateCleanup({ mode: e.target.value })}
          className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-800 focus:border-neutral-900 focus:outline-none disabled:bg-neutral-50 disabled:text-neutral-400"
        >
          <option value="none">None (Keep Original Pixels)</option>
          <option value="solid">Solid Fill (Median Border Sample)</option>
          <option value="blend">Local Interpolation (Edge Blend)</option>
        </select>

        {selectedRegion && cleanup.mode !== 'none' && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[11px] text-neutral-600">
              <span>Cleanup Padding</span>
              <span className="font-mono">{cleanup.padding}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={24}
              step={1}
              value={cleanup.padding}
              onChange={(e) => onUpdateCleanup({ padding: Number(e.target.value) })}
              className="w-full accent-neutral-900"
            />
          </div>
        )}
      </div>

      {/* Manual Cleanup Brush */}
      <div className="space-y-3 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-neutral-800">Canvas Tool</span>
          <div className="flex rounded-lg border border-neutral-200 bg-white p-0.5">
            <button
              type="button"
              disabled={!hasImage}
              onClick={() => onToolModeChange('select')}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                toolMode === 'select'
                  ? 'bg-neutral-900 text-white'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <MousePointer2 className="h-3 w-3" />
              <span>Select</span>
            </button>
            <button
              type="button"
              disabled={!hasImage}
              onClick={() => onToolModeChange('brush')}
              className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                toolMode === 'brush'
                  ? 'bg-neutral-900 text-white'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              <Paintbrush className="h-3 w-3" />
              <span>Brush</span>
            </button>
          </div>
        </div>

        {toolMode === 'brush' && (
          <div className="space-y-2.5 border-t border-neutral-200 pt-2.5">
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11px] text-neutral-600">
                <span>Brush Size</span>
                <span className="font-mono">{brushSize}px</span>
              </div>
              <input
                type="range"
                min={4}
                max={80}
                value={brushSize}
                onChange={(e) => onBrushSizeChange(Number(e.target.value))}
                className="w-full accent-neutral-900"
              />
            </div>

            <label className="flex cursor-pointer items-center justify-between text-[11px] text-neutral-700">
              <span>Auto-sample surrounding color</span>
              <input
                type="checkbox"
                checked={brushAutoSample}
                onChange={(e) => onBrushAutoSampleChange(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-neutral-300 accent-neutral-900"
              />
            </label>

            {!brushAutoSample && (
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-neutral-600">Manual Brush Color</span>
                <input
                  type="color"
                  value={brushColor}
                  onChange={(e) => onBrushColorChange(e.target.value)}
                  className="h-5 w-8 cursor-pointer border-0 bg-transparent p-0"
                />
              </div>
            )}
          </div>
        )}

        {brushStrokeCount > 0 && (
          <button
            type="button"
            onClick={onClearBrushStrokes}
            className="flex w-full items-center justify-center gap-1.5 rounded-md border border-neutral-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100"
          >
            <Eraser className="h-3 w-3" />
            <span>Clear Brush Strokes ({brushStrokeCount})</span>
          </button>
        )}

        <p className="text-[10px] leading-relaxed text-neutral-500">
          Solid fill and edge blending work best on uniform or smooth gradients. For textured or photographic backgrounds, use the manual brush tool.
        </p>
      </div>
    </section>
  );
}
