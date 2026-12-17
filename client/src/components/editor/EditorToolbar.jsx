import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Download,
  Columns2,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo.jsx';

export function EditorToolbar({
  hasImage,
  zoom,
  canUndo,
  canRedo,
  compareMode,
  isExporting,
  onUndo,
  onRedo,
  onZoomIn,
  onZoomOut,
  onResetView,
  onCompareModeChange,
  onExport,
}) {
  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-2 border-b border-neutral-200 bg-white px-3 sm:px-4">
      {/* Left: Back & Brand */}
      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-neutral-900"
          title="Back to Dashboard"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Dashboard</span>
        </Link>
        <div className="hidden h-5 w-px bg-neutral-200 sm:block" />
        <div className="hidden sm:block">
          <BrandLogo compact />
        </div>
        <span className="hidden text-xs font-medium text-neutral-700 md:inline">
          Editor Workspace
        </span>
      </div>

      {/* Center: History, Zoom & Compare */}
      <div className="flex items-center gap-1 sm:gap-2">
        <div className="flex items-center rounded-lg border border-neutral-200 bg-neutral-50 p-0.5">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo"
            aria-label="Undo"
            className="rounded-md p-1.5 text-neutral-700 transition-colors hover:bg-white hover:text-neutral-900 disabled:cursor-not-allowed disabled:text-neutral-400 disabled:opacity-50 disabled:hover:bg-transparent"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo"
            aria-label="Redo"
            className="rounded-md p-1.5 text-neutral-700 transition-colors hover:bg-white hover:text-neutral-900 disabled:cursor-not-allowed disabled:text-neutral-400 disabled:opacity-50 disabled:hover:bg-transparent"
          >
            <Redo2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex items-center rounded-lg border border-neutral-200 bg-neutral-50 p-0.5">
          <button
            type="button"
            onClick={onZoomOut}
            disabled={!hasImage || zoom <= 25}
            title="Zoom out"
            aria-label="Zoom out"
            className="rounded-md p-1.5 text-neutral-700 transition-colors hover:bg-white hover:text-neutral-900 disabled:cursor-not-allowed disabled:text-neutral-400 disabled:hover:bg-transparent"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-[3.25rem] text-center text-xs font-medium tabular-nums text-neutral-700">
            {zoom}%
          </span>
          <button
            type="button"
            onClick={onZoomIn}
            disabled={!hasImage || zoom >= 200}
            title="Zoom in"
            aria-label="Zoom in"
            className="rounded-md p-1.5 text-neutral-700 transition-colors hover:bg-white hover:text-neutral-900 disabled:cursor-not-allowed disabled:text-neutral-400 disabled:hover:bg-transparent"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={onResetView}
          disabled={!hasImage}
          title="Reset zoom to 100%"
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 transition-colors hover:bg-neutral-50 hover:text-neutral-900 disabled:cursor-not-allowed disabled:text-neutral-400 disabled:hover:bg-white"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Reset</span>
        </button>

        {/* Compare Mode Switcher */}
        <div
          className="hidden items-center rounded-lg border border-neutral-200 bg-neutral-50 p-0.5 sm:flex"
          role="group"
          aria-label="Compare original and edited image"
        >
          {[
            { id: 'edited', label: 'Edited' },
            { id: 'original', label: 'Original' },
            { id: 'split', label: 'Split' },
          ].map((mode) => (
            <button
              key={mode.id}
              type="button"
              disabled={!hasImage}
              onClick={() => onCompareModeChange(mode.id)}
              className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                compareMode === mode.id
                  ? 'bg-white text-neutral-900 shadow-2xs'
                  : 'text-neutral-600 hover:text-neutral-900'
              }`}
            >
              {mode.id === 'split' ? (
                <span className="inline-flex items-center gap-1">
                  <Columns2 className="h-3 w-3" />
                  <span>{mode.label}</span>
                </span>
              ) : (
                mode.label
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Right: Export */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onExport}
          disabled={!hasImage || isExporting}
          title="Export full-resolution PNG"
          className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{isExporting ? 'Exporting...' : 'Export PNG'}</span>
        </button>
      </div>
    </header>
  );
}
