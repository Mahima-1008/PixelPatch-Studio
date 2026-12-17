import { Loader2, CheckCircle2, AlertCircle, SearchX } from 'lucide-react';

export function OCRProgress({
  status,
  progress,
  statusMessage,
  regionCount,
  error,
}) {
  if (status === 'idle') {
    return null;
  }

  if (status === 'initializing' || status === 'processing') {
    return (
      <div className="space-y-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-1.5 font-medium text-neutral-800">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-neutral-700" />
            <span>{statusMessage || 'Processing image...'}</span>
          </span>
          <span className="font-mono text-[11px] font-medium tabular-nums text-neutral-600">
            {progress}%
          </span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
          <div
            className="h-full rounded-full bg-neutral-900 transition-all duration-150"
            style={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
          />
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div
        role="alert"
        className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700"
      >
        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-600" />
        <p className="leading-relaxed">{error || 'OCR processing failed.'}</p>
      </div>
    );
  }

  if (status === 'empty') {
    return (
      <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800">
        <SearchX className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
        <p className="leading-relaxed">
          {statusMessage || 'No text was detected in this image. Try enabling contrast enhancement.'}
        </p>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-800">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
        <span>
          {regionCount} text {regionCount === 1 ? 'region' : 'regions'} detected
        </span>
      </div>
    );
  }

  return null;
}
