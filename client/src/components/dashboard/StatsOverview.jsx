import { FolderKanban, ScanText, Download } from 'lucide-react';

const STATS = [
  {
    id: 'projects',
    label: 'Projects',
    value: '0',
    hint: 'Saved projects (Phase 2)',
    icon: FolderKanban,
  },
  {
    id: 'ocr-scans',
    label: 'Text Regions Detected',
    value: '0',
    hint: 'OCR engine pending',
    icon: ScanText,
  },
  {
    id: 'exports',
    label: 'Exports',
    value: '0',
    hint: 'PNG / JPG / WebP outputs',
    icon: Download,
  },
];

export function StatsOverview() {
  return (
    <section aria-label="Usage statistics">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {STATS.map(({ id, label, value, hint, icon: Icon }) => (
          <div
            key={id}
            className="rounded-xl border border-neutral-200 bg-white p-5 shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500">{label}</span>
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-600">
                <Icon className="h-4 w-4" strokeWidth={1.75} />
              </div>
            </div>
            <div className="mt-3 text-2xl font-semibold tracking-tight text-neutral-900">
              {value}
            </div>
            <p className="mt-1 text-xs text-neutral-500">{hint}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
