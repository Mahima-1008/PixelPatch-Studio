import { ScanText } from 'lucide-react';

export function BrandLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-900 text-white shadow-xs">
        <ScanText className="h-4 w-4" strokeWidth={2} />
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-sm font-semibold tracking-tight text-neutral-900">
            PixelPatch
          </span>
          <span className="text-[11px] font-medium text-neutral-500">
            Studio
          </span>
        </div>
      )}
    </div>
  );
}
