import { ScanText, Loader2 } from 'lucide-react';
import { SUPPORTED_OCR_LANGUAGES } from '../../services/ocrService.js';
import { OCRProgress } from './OCRProgress.jsx';

export function OCRControls({
  hasImage,
  isProcessing,
  status,
  progress,
  statusMessage,
  regionCount,
  error,
  language,
  preprocessEnabled,
  onLanguageChange,
  onPreprocessChange,
  onDetectText,
}) {
  return (
    <div className="space-y-3">
      <button
        type="button"
        onClick={onDetectText}
        disabled={!hasImage || isProcessing}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-neutral-900 px-3 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-neutral-800 disabled:cursor-not-allowed disabled:bg-neutral-200 disabled:text-neutral-500"
      >
        {isProcessing ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Detecting Text...</span>
          </>
        ) : (
          <>
            <ScanText className="h-4 w-4" />
            <span>Detect Text</span>
          </>
        )}
      </button>

      <div className="space-y-2.5 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="ocr-language"
            className="text-[11px] font-medium text-neutral-600"
          >
            Language
          </label>
          <select
            id="ocr-language"
            value={language}
            disabled={isProcessing}
            onChange={(e) => onLanguageChange(e.target.value)}
            className="rounded-md border border-neutral-200 bg-white px-2 py-1 text-[11px] font-medium text-neutral-700 focus:outline-none focus:ring-1 focus:ring-neutral-900 disabled:opacity-50"
          >
            {SUPPORTED_OCR_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>

        <label className="flex cursor-pointer items-center justify-between gap-2 text-[11px] text-neutral-600">
          <span>Enhance contrast (grayscale)</span>
          <input
            type="checkbox"
            checked={preprocessEnabled}
            disabled={isProcessing}
            onChange={(e) => onPreprocessChange(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-neutral-300 accent-neutral-900"
          />
        </label>
      </div>

      <OCRProgress
        status={status}
        progress={progress}
        statusMessage={statusMessage}
        regionCount={regionCount}
        error={error}
      />
    </div>
  );
}
