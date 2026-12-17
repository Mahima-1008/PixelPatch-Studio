import { useState } from 'react';
import { Pencil, Check, X, Trash2, ScanText } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge.jsx';

export function DetectedTextList({
  hasImage,
  ocrStatus,
  regions = [],
  selectedRegionId,
  onSelectRegion,
  onUpdateRegionText,
  onDeleteRegion,
}) {
  const [editingId, setEditingId] = useState(null);
  const [draftText, setDraftText] = useState('');

  const startEdit = (region, event) => {
    event.stopPropagation();
    setEditingId(region.id);
    setDraftText(region.correctedText);
  };

  const cancelEdit = (event) => {
    event?.stopPropagation();
    setEditingId(null);
    setDraftText('');
  };

  const saveEdit = (regionId, event) => {
    event?.stopPropagation();
    onUpdateRegionText(regionId, draftText.trim() || draftText);
    setEditingId(null);
    setDraftText('');
  };

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
          Detected Text
        </h2>
        <StatusBadge tone="neutral">{regions.length}</StatusBadge>
      </div>

      {regions.length === 0 ? (
        <div className="rounded-lg border border-dashed border-neutral-200 bg-neutral-50/70 p-4 text-center">
          <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-400">
            <ScanText className="h-4 w-4" />
          </div>
          <p className="text-xs font-medium text-neutral-700">
            {!hasImage
              ? 'No image loaded'
              : ocrStatus === 'empty'
              ? 'No text detected'
              : 'Ready for OCR'}
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-neutral-500">
            {!hasImage
              ? 'Upload an image to detect text regions.'
              : ocrStatus === 'empty'
              ? 'No readable text was found. Try another image or enable contrast enhancement.'
              : 'Click "Detect Text" in the left panel to extract text regions.'}
          </p>
        </div>
      ) : (
        <ul className="max-h-72 space-y-2 overflow-y-auto pr-0.5">
          {regions.map((region) => {
            const isSelected = region.id === selectedRegionId;
            const isEditing = editingId === region.id;

            return (
              <li
                key={region.id}
                onClick={() => onSelectRegion(region.id)}
                className={`cursor-pointer rounded-lg border p-2.5 transition-colors ${
                  isSelected
                    ? 'border-sky-500 bg-sky-50/60'
                    : 'border-neutral-200 bg-white hover:border-neutral-300 hover:bg-neutral-50/60'
                }`}
              >
                {isEditing ? (
                  <div className="space-y-2" onClick={(e) => e.stopPropagation()}>
                    <input
                      type="text"
                      value={draftText}
                      onChange={(e) => setDraftText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit(region.id);
                        if (e.key === 'Escape') cancelEdit();
                      }}
                      autoFocus
                      aria-label="Edit detected text"
                      className="w-full rounded-md border border-neutral-300 bg-white px-2.5 py-1.5 text-xs text-neutral-900 focus:border-neutral-900 focus:outline-none"
                    />
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={cancelEdit}
                        className="inline-flex items-center gap-1 rounded-md border border-neutral-200 bg-white px-2 py-1 text-[11px] font-medium text-neutral-600 hover:bg-neutral-50"
                      >
                        <X className="h-3 w-3" />
                        <span>Cancel</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => saveEdit(region.id, e)}
                        className="inline-flex items-center gap-1 rounded-md bg-neutral-900 px-2 py-1 text-[11px] font-medium text-white hover:bg-neutral-800"
                      >
                        <Check className="h-3 w-3" />
                        <span>Save</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="truncate text-xs font-medium text-neutral-900">
                          {region.correctedText}
                        </p>
                        {region.isEdited && (
                          <StatusBadge tone="success">Edited</StatusBadge>
                        )}
                      </div>
                      <p className="mt-1 text-[11px] text-neutral-500">
                        {region.confidence}% conf · ({region.bbox.x}, {region.bbox.y})
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => startEdit(region, e)}
                        aria-label={`Edit "${region.correctedText}"`}
                        title="Edit text"
                        className="rounded p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-800"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteRegion(region.id);
                        }}
                        aria-label={`Delete "${region.correctedText}"`}
                        title="Delete detection"
                        className="rounded p-1 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
