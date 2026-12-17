import {
  Type,
  AlignLeft,
  AlignCenter,
  AlignRight,
} from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge.jsx';

export function EditorRightPanel({ hasImage }) {
  return (
    <aside className="flex w-full shrink-0 flex-col border-t border-neutral-200 bg-white lg:w-72 lg:border-t-0 lg:border-l">
      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
            Text Properties
          </h2>
          <StatusBadge tone="neutral">Phase 2</StatusBadge>
        </div>

        <div className="rounded-lg border border-dashed border-neutral-200 bg-neutral-50/70 p-3.5 text-center">
          <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-400">
            <Type className="h-4 w-4" />
          </div>
          <p className="text-xs font-medium text-neutral-700">
            {hasImage ? 'No text region selected' : 'Waiting for image'}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-neutral-500">
            {hasImage
              ? 'Typography and text replacement controls will activate once OCR text detection is integrated.'
              : 'Upload an image to inspect it on the canvas. Text editing controls activate after OCR detection.'}
          </p>
        </div>

        {/* Disabled Typography Controls Preview */}
        <fieldset disabled className="space-y-4 opacity-55">
          <div className="space-y-1.5">
            <label
              htmlFor="text-content"
              className="block text-xs font-medium text-neutral-700"
            >
              Text Content
            </label>
            <textarea
              id="text-content"
              rows={3}
              placeholder="Detected text will appear here..."
              className="w-full resize-none rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-700 placeholder:text-neutral-400"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="font-family"
              className="block text-xs font-medium text-neutral-700"
            >
              Font Family
            </label>
            <select
              id="font-family"
              defaultValue="Inter"
              className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-700"
            >
              <option value="Inter">Inter</option>
              <option value="Arial">Arial</option>
              <option value="Georgia">Georgia</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label
                htmlFor="font-size"
                className="block text-xs font-medium text-neutral-700"
              >
                Size (px)
              </label>
              <input
                id="font-size"
                type="number"
                defaultValue={16}
                className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5 text-xs text-neutral-700"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="font-weight"
                className="block text-xs font-medium text-neutral-700"
              >
                Weight
              </label>
              <select
                id="font-weight"
                defaultValue="500"
                className="w-full rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-xs text-neutral-700"
              >
                <option value="400">Regular</option>
                <option value="500">Medium</option>
                <option value="600">Semibold</option>
                <option value="700">Bold</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-neutral-700">
                Alignment
              </span>
              <div className="flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5">
                <button
                  type="button"
                  aria-label="Align left"
                  className="flex flex-1 justify-center rounded py-1 text-neutral-500"
                >
                  <AlignLeft className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Align center"
                  className="flex flex-1 justify-center rounded py-1 text-neutral-500"
                >
                  <AlignCenter className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  aria-label="Align right"
                  className="flex flex-1 justify-center rounded py-1 text-neutral-500"
                >
                  <AlignRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="text-color"
                className="block text-xs font-medium text-neutral-700"
              >
                Color
              </label>
              <div className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5">
                <span className="h-3.5 w-3.5 rounded-xs border border-neutral-300 bg-neutral-900" />
                <span className="text-xs font-mono text-neutral-600">#171717</span>
              </div>
            </div>
          </div>
        </fieldset>
      </div>
    </aside>
  );
}
