import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Download,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo.jsx';

export function EditorToolbar({
  hasImage,
  zoom,
  onZoomIn,
  onZoomOut,
  onResetView,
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

      {/* Center: History & Zoom Controls */}
      <div className="flex items-center gap-1 sm:gap-2">
        <div className="flex items-center rounded-lg border border-neutral-200 bg-neutral-50 p-0.5">
          <button
            type="button"
            disabled
            title="Undo (Available in Phase 2)"
            aria-label="Undo"
            className="rounded-md p-1.5 text-neutral-400 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled
            title="Redo (Available in Phase 2)"
            aria-label="Redo"
            className="rounded-md p-1.5 text-neutral-400 disabled:cursor-not-allowed disabled:opacity-50"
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
      </div>

      {/* Right: Export */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled
          title="Export image (Available in a later phase)"
          className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white opacity-45 cursor-not-allowed"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
}
