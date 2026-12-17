import { useRef } from 'react';
import {
  UploadCloud,
  RefreshCw,
  Trash2,
  AlertCircle,
  X,
  FileImage,
} from 'lucide-react';
import {
  ACCEPTED_EXTENSIONS,
  formatFileSize,
} from '../../utils/fileValidation.js';

export function ImageUploadCard({
  imageData,
  error,
  isDragging,
  onDragStateChange,
  onFileSelect,
  onClearImage,
  onClearError,
}) {
  const fileInputRef = useRef(null);

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleInputChange = async (event) => {
    const file = event.target.files?.[0];
    if (file) {
      await onFileSelect(file);
    }
    // Reset input so selecting the same file again triggers onChange
    event.target.value = '';
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isDragging) onDragStateChange(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    onDragStateChange(false);
  };

  const handleDrop = async (event) => {
    event.preventDefault();
    event.stopPropagation();
    onDragStateChange(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      await onFileSelect(file);
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_EXTENSIONS.join(',')}
        onChange={handleInputChange}
        className="hidden"
        aria-label="Upload image file"
      />

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <p className="flex-1 leading-relaxed">{error}</p>
          <button
            type="button"
            onClick={onClearError}
            className="rounded p-0.5 text-red-500 hover:bg-red-100 hover:text-red-800"
            aria-label="Dismiss upload error"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {!imageData ? (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={openFilePicker}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              openFilePicker();
            }
          }}
          role="button"
          tabIndex={0}
          aria-label="Drop an image here or click to browse"
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-7 text-center transition-colors focus:outline-none focus:ring-2 focus:ring-neutral-900 focus:ring-offset-1 ${
            isDragging
              ? 'border-neutral-900 bg-neutral-100'
              : 'border-neutral-300 bg-neutral-50/70 hover:border-neutral-400 hover:bg-neutral-50'
          }`}
        >
          <div className="mb-2.5 flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 shadow-2xs">
            <UploadCloud className="h-4 w-4" strokeWidth={1.75} />
          </div>
          <p className="text-xs font-medium text-neutral-900">
            Drop image here or <span className="underline underline-offset-2">browse</span>
          </p>
          <p className="mt-1 text-[11px] text-neutral-500">
            JPG, JPEG, PNG, WebP · Max 10 MB
          </p>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`rounded-xl border bg-neutral-50/60 p-3 transition-colors ${
            isDragging ? 'border-neutral-900 bg-neutral-100' : 'border-neutral-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-white">
              <img
                src={imageData.previewUrl}
                alt={imageData.name}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p
                className="truncate text-xs font-medium text-neutral-900"
                title={imageData.name}
              >
                {imageData.name}
              </p>
              <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-neutral-500">
                <FileImage className="h-3 w-3 shrink-0" />
                <span>
                  {imageData.width} × {imageData.height}px · {formatFileSize(imageData.size)}
                </span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={openFilePicker}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs font-medium text-neutral-700 shadow-2xs transition-colors hover:bg-neutral-50 hover:text-neutral-900"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Replace</span>
            </button>
            <button
              type="button"
              onClick={onClearImage}
              className="inline-flex items-center justify-center rounded-lg border border-neutral-200 bg-white p-1.5 text-neutral-500 shadow-2xs transition-colors hover:border-red-200 hover:bg-red-50 hover:text-red-600"
              aria-label="Remove image"
              title="Remove image"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
