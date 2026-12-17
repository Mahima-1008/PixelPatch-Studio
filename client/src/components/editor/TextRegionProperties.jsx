import { useEffect, useState } from 'react';
import { Type, Check, RotateCcw } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge.jsx';

export function TextRegionProperties({
  selectedRegion,
  onUpdateRegionText,
}) {
  const [draftText, setDraftText] = useState('');

  useEffect(() => {
    setDraftText(selectedRegion?.correctedText ?? '');
  }, [selectedRegion?.id, selectedRegion?.correctedText]);

  if (!selectedRegion) {
    return (
      <section className="space-y-3 border-t border-neutral-200 pt-5">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Selected Region
        </h2>
        <div className="rounded-lg border border-dashed border-neutral-200 bg-neutral-50/70 p-4 text-center">
          <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-400">
            <Type className="h-4 w-4" />
          </div>
          <p className="text-xs font-medium text-neutral-700">
            No region selected
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-neutral-500">
            Click a bounding box on the image or an item in Detected Text to inspect and correct it.
          </p>
        </div>
      </section>
    );
  }

  const hasUnsavedChanges = draftText !== selectedRegion.correctedText;

  const handleSave = (e) => {
    e.preventDefault();
    onUpdateRegionText(selectedRegion.id, draftText);
  };

  const handleCancel = () => {
    setDraftText(selectedRegion.correctedText);
  };

  const handleResetToOriginal = () => {
    setDraftText(selectedRegion.originalText);
    onUpdateRegionText(selectedRegion.id, selectedRegion.originalText);
  };

  return (
    <section className="space-y-4 border-t border-neutral-200 pt-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Selected Region
        </h2>
        <StatusBadge tone={selectedRegion.isEdited ? 'success' : 'info'}>
          {selectedRegion.confidence}% conf
        </StatusBadge>
      </div>

      <div className="space-y-1">
        <span className="block text-[11px] font-medium text-neutral-500">
          Original OCR Text
        </span>
        <div className="rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs text-neutral-700">
          {selectedRegion.originalText}
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-2">
        <label
          htmlFor="region-corrected-text"
          className="block text-[11px] font-medium text-neutral-500"
        >
          Corrected Text
        </label>
        <textarea
          id="region-corrected-text"
          rows={2}
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          className="w-full resize-none rounded-lg border border-neutral-300 bg-white px-3 py-2 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
        />
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleResetToOriginal}
            disabled={!selectedRegion.isEdited && !hasUnsavedChanges}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-neutral-500 hover:text-neutral-900 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Revert</span>
          </button>

          <div className="flex items-center gap-1.5">
            {hasUnsavedChanges && (
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-md border border-neutral-200 bg-white px-2.5 py-1 text-[11px] font-medium text-neutral-600 hover:bg-neutral-50"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={!hasUnsavedChanges}
              className="inline-flex items-center gap-1 rounded-md bg-neutral-900 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
            >
              <Check className="h-3 w-3" />
              <span>Save</span>
            </button>
          </div>
        </div>
      </form>

      <div className="grid grid-cols-2 gap-2 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 text-[11px]">
        <div>
          <span className="text-neutral-500">X:</span>{' '}
          <span className="font-mono font-medium text-neutral-800">
            {selectedRegion.bbox.x}px
          </span>
        </div>
        <div>
          <span className="text-neutral-500">Y:</span>{' '}
          <span className="font-mono font-medium text-neutral-800">
            {selectedRegion.bbox.y}px
          </span>
        </div>
        <div>
          <span className="text-neutral-500">Width:</span>{' '}
          <span className="font-mono font-medium text-neutral-800">
            {selectedRegion.bbox.width}px
          </span>
        </div>
        <div>
          <span className="text-neutral-500">Height:</span>{' '}
          <span className="font-mono font-medium text-neutral-800">
            {selectedRegion.bbox.height}px
          </span>
        </div>
      </div>

      {selectedRegion.lineText && (
        <div className="space-y-1">
          <span className="block text-[11px] font-medium text-neutral-500">
            Line Context
          </span>
          <p className="rounded-lg border border-neutral-200 bg-neutral-50 px-2.5 py-1.5 text-[11px] text-neutral-600">
            {selectedRegion.lineText}
          </p>
        </div>
      )}
    </section>
  );
}
