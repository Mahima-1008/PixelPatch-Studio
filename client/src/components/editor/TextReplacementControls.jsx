import {
  AlignLeft,
  AlignCenter,
  AlignRight,
  Sparkles,
  RotateCcw,
  Type,
} from 'lucide-react';
import { BROWSER_SAFE_FONTS } from '../../utils/fontMatching.js';
import { StatusBadge } from '../common/StatusBadge.jsx';

export function TextReplacementControls({
  selectedRegion,
  regionEdit,
  onUpdateReplacement,
  onApplyFontSuggestion,
  onDeselectRegion,
}) {
  if (!selectedRegion || !regionEdit) {
    return (
      <section className="space-y-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Text Replacement
        </h2>
        <div className="rounded-lg border border-dashed border-neutral-200 bg-neutral-50/70 p-4 text-center">
          <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-400">
            <Type className="h-4 w-4" />
          </div>
          <p className="text-xs font-medium text-neutral-700">No region selected</p>
          <p className="mt-1 text-[11px] leading-relaxed text-neutral-500">
            Click a detected bounding box on the canvas or in the left panel to edit its replacement text.
          </p>
        </div>
      </section>
    );
  }

  const rep = regionEdit.replacement;

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Text Replacement
        </h2>
        <div className="flex items-center gap-1.5">
          <StatusBadge tone="info">{selectedRegion.confidence}%</StatusBadge>
          <button
            type="button"
            onClick={onDeselectRegion}
            className="text-[11px] font-medium text-neutral-500 hover:text-neutral-900"
          >
            Deselect
          </button>
        </div>
      </div>

      {/* Original OCR & Coordinates */}
      <div className="rounded-lg border border-neutral-200 bg-neutral-50/70 p-2.5 text-[11px]">
        <div className="flex items-center justify-between text-neutral-500">
          <span>Original OCR:</span>
          <span className="font-mono">
            ({selectedRegion.bbox.x}, {selectedRegion.bbox.y}) · {selectedRegion.bbox.width}×{selectedRegion.bbox.height}
          </span>
        </div>
        <p className="mt-1 truncate font-medium text-neutral-800" title={selectedRegion.originalText}>
          {selectedRegion.originalText}
        </p>
      </div>

      {/* Enable Replacement Toggle */}
      <label className="flex cursor-pointer items-center justify-between rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs font-medium text-neutral-800">
        <span>Render Replacement Text</span>
        <input
          type="checkbox"
          checked={rep.enabled}
          onChange={(e) => onUpdateReplacement({ enabled: e.target.checked })}
          className="h-4 w-4 rounded border-neutral-300 accent-neutral-900"
        />
      </label>

      {/* Replacement Text Input */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label
            htmlFor="replacement-text-input"
            className="text-xs font-medium text-neutral-700"
          >
            Replacement Text
          </label>
          <button
            type="button"
            onClick={onApplyFontSuggestion}
            title="Apply heuristic font & color suggestion from region geometry"
            className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-neutral-50 px-2 py-0.5 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100"
          >
            <Sparkles className="h-3 w-3" />
            <span>Suggest Style</span>
          </button>
        </div>
        <textarea
          id="replacement-text-input"
          rows={2}
          value={rep.text}
          onChange={(e) =>
            onUpdateReplacement({
              text: e.target.value,
              enabled: true,
            })
          }
          placeholder="Enter replacement text..."
          className="w-full resize-none rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
        />
      </div>

      {/* Font Family */}
      <div className="space-y-1.5">
        <label htmlFor="rep-font-family" className="block text-xs font-medium text-neutral-700">
          Font Family
        </label>
        <select
          id="rep-font-family"
          value={rep.fontFamily}
          onChange={(e) => onUpdateReplacement({ fontFamily: e.target.value })}
          className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-800 focus:border-neutral-900 focus:outline-none"
        >
          {BROWSER_SAFE_FONTS.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </select>
      </div>

      {/* Size & Weight */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="space-y-1">
          <label htmlFor="rep-font-size" className="block text-[11px] font-medium text-neutral-600">
            Size (px)
          </label>
          <input
            id="rep-font-size"
            type="number"
            min={8}
            max={240}
            value={rep.fontSize}
            onChange={(e) =>
              onUpdateReplacement({ fontSize: Math.max(8, Number(e.target.value) || 8) })
            }
            className="w-full rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs text-neutral-800 focus:border-neutral-900 focus:outline-none"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="rep-font-weight" className="block text-[11px] font-medium text-neutral-600">
            Weight
          </label>
          <select
            id="rep-font-weight"
            value={rep.fontWeight}
            onChange={(e) => onUpdateReplacement({ fontWeight: e.target.value })}
            className="w-full rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-xs text-neutral-800 focus:border-neutral-900 focus:outline-none"
          >
            <option value="400">Regular</option>
            <option value="500">Medium</option>
            <option value="600">Semibold</option>
            <option value="700">Bold</option>
          </select>
        </div>
      </div>

      {/* Color & Opacity */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="space-y-1">
          <label htmlFor="rep-color" className="block text-[11px] font-medium text-neutral-600">
            Text Color
          </label>
          <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-white px-2 py-1">
            <input
              id="rep-color"
              type="color"
              value={rep.color}
              onChange={(e) => onUpdateReplacement({ color: e.target.value })}
              className="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
            />
            <span className="font-mono text-[11px] text-neutral-700">{rep.color}</span>
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="rep-opacity" className="block text-[11px] font-medium text-neutral-600">
            Opacity ({Math.round((rep.opacity ?? 1) * 100)}%)
          </label>
          <input
            id="rep-opacity"
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={rep.opacity ?? 1}
            onChange={(e) => onUpdateReplacement({ opacity: Number(e.target.value) })}
            className="mt-1.5 w-full accent-neutral-900"
          />
        </div>
      </div>

      {/* Horizontal & Vertical Alignment */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="space-y-1">
          <span className="block text-[11px] font-medium text-neutral-600">Align</span>
          <div className="flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5">
            {[
              { id: 'left', icon: AlignLeft, label: 'Left' },
              { id: 'center', icon: AlignCenter, label: 'Center' },
              { id: 'right', icon: AlignRight, label: 'Right' },
            ].map(({ id, icon: Icon, label }) => (
              <button
                key={id}
                type="button"
                aria-label={`Align ${label}`}
                onClick={() => onUpdateReplacement({ align: id })}
                className={`flex flex-1 justify-center rounded py-1 transition-colors ${
                  rep.align === id
                    ? 'bg-white text-neutral-900 shadow-2xs'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="rep-valign" className="block text-[11px] font-medium text-neutral-600">
            Vertical
          </label>
          <select
            id="rep-valign"
            value={rep.verticalAlign || 'middle'}
            onChange={(e) => onUpdateReplacement({ verticalAlign: e.target.value })}
            className="w-full rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-xs text-neutral-800 focus:border-neutral-900 focus:outline-none"
          >
            <option value="top">Top</option>
            <option value="middle">Middle</option>
            <option value="bottom">Bottom</option>
          </select>
        </div>
      </div>

      {/* Spacing, Line Height, Rotation */}
      <div className="grid grid-cols-3 gap-2">
        <div className="space-y-1">
          <label htmlFor="rep-spacing" className="block text-[10px] font-medium text-neutral-600">
            Spacing (px)
          </label>
          <input
            id="rep-spacing"
            type="number"
            min={-5}
            max={30}
            step={0.5}
            value={rep.letterSpacing ?? 0}
            onChange={(e) => onUpdateReplacement({ letterSpacing: Number(e.target.value) || 0 })}
            className="w-full rounded-lg border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-800"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="rep-line-height" className="block text-[10px] font-medium text-neutral-600">
            Line Ht
          </label>
          <input
            id="rep-line-height"
            type="number"
            min={0.8}
            max={3}
            step={0.1}
            value={rep.lineHeight ?? 1.2}
            onChange={(e) =>
              onUpdateReplacement({ lineHeight: Math.max(0.8, Number(e.target.value) || 1.2) })
            }
            className="w-full rounded-lg border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-800"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="rep-rotation" className="block text-[10px] font-medium text-neutral-600">
            Rotate (°)
          </label>
          <input
            id="rep-rotation"
            type="number"
            min={-180}
            max={180}
            step={1}
            value={rep.rotation ?? 0}
            onChange={(e) => onUpdateReplacement({ rotation: Number(e.target.value) || 0 })}
            className="w-full rounded-lg border border-neutral-200 bg-white px-2 py-1 text-xs text-neutral-800"
          />
        </div>
      </div>

      {/* Position Offset */}
      <div className="space-y-1.5 border-t border-neutral-100 pt-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-neutral-600">
            Position Offset (% of image)
          </span>
          <button
            type="button"
            onClick={() => onUpdateReplacement({ offsetNormX: 0, offsetNormY: 0 })}
            className="inline-flex items-center gap-1 text-[11px] text-neutral-500 hover:text-neutral-900"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-2 py-1 text-[11px]">
            <span className="text-neutral-500">X</span>
            <input
              type="number"
              step={0.5}
              value={Number(((rep.offsetNormX || 0) * 100).toFixed(1))}
              onChange={(e) =>
                onUpdateReplacement({ offsetNormX: (Number(e.target.value) || 0) / 100 })
              }
              className="w-full bg-transparent font-mono text-neutral-800 focus:outline-none"
            />
          </label>
          <label className="flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-neutral-50 px-2 py-1 text-[11px]">
            <span className="text-neutral-500">Y</span>
            <input
              type="number"
              step={0.5}
              value={Number(((rep.offsetNormY || 0) * 100).toFixed(1))}
              onChange={(e) =>
                onUpdateReplacement({ offsetNormY: (Number(e.target.value) || 0) / 100 })
              }
              className="w-full bg-transparent font-mono text-neutral-800 focus:outline-none"
            />
          </label>
        </div>
      </div>
    </section>
  );
}
