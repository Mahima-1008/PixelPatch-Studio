import { Link } from 'react-router-dom';
import {
  Upload,
  ScanText,
  Type,
  Download,
  ArrowRight,
  Info,
} from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout.jsx';
import { StatusBadge } from '../components/common/StatusBadge.jsx';

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Upload Image',
    description:
      'Drag and drop or browse a JPG, JPEG, PNG, or WebP file (up to 10 MB) for instant browser-side preview.',
    icon: Upload,
    status: 'Available Now',
    tone: 'success',
  },
  {
    step: '02',
    title: 'Detect Text',
    description:
      'Run OCR analysis to locate text regions, bounding boxes, and extracted copy across your image.',
    icon: ScanText,
    status: 'Phase 2',
    tone: 'neutral',
  },
  {
    step: '03',
    title: 'Edit & Style Typography',
    description:
      'Correct typos, rewrite labels, and match font family, size, weight, alignment, and color.',
    icon: Type,
    status: 'Phase 2',
    tone: 'neutral',
  },
  {
    step: '04',
    title: 'Export Modified Image',
    description:
      'Download a clean, flattened image with your updated text seamlessly rendered onto the canvas.',
    icon: Download,
    status: 'Phase 3',
    tone: 'neutral',
  },
];

export function AboutPage() {
  return (
    <DashboardLayout
      title="About & Help"
      subtitle="How PixelPatch Studio works and current workspace capabilities"
    >
      <div className="mx-auto max-w-4xl space-y-8">
        <section className="rounded-xl border border-neutral-200 bg-white p-6 shadow-2xs">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-700">
              <Info className="h-4 w-4" />
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-semibold text-neutral-900">
                  About PixelPatch Studio
                </h2>
                <StatusBadge tone="info">Phase 1 · Foundation</StatusBadge>
              </div>
              <p className="text-sm leading-relaxed text-neutral-600">
                PixelPatch Studio is an OCR-assisted image text correction workspace designed for fixing typos, updating screenshots, and localizing visual assets without recreating designs from scratch.
              </p>
              <p className="text-xs leading-relaxed text-neutral-500">
                In Phase 1, you can explore the dashboard, open the editor workspace, and upload or replace images locally in your browser. Server persistence and OCR processing will be added in subsequent phases.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="workflow-heading" className="space-y-4">
          <h2 id="workflow-heading" className="text-sm font-semibold text-neutral-900">
            Product Workflow
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {WORKFLOW_STEPS.map(({ step, title, description, icon: Icon, status, tone }) => (
              <div
                key={step}
                className="flex flex-col justify-between rounded-xl border border-neutral-200 bg-white p-5 shadow-2xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-700">
                        <Icon className="h-4 w-4" strokeWidth={1.75} />
                      </div>
                      <span className="text-xs font-semibold text-neutral-400">
                        STEP {step}
                      </span>
                    </div>
                    <StatusBadge tone={tone}>{status}</StatusBadge>
                  </div>
                  <h3 className="mt-4 text-sm font-semibold text-neutral-900">
                    {title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                    {description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
          <div>
            <h3 className="text-sm font-semibold text-neutral-900">
              Ready to test image upload?
            </h3>
            <p className="mt-0.5 text-xs text-neutral-500">
              Supported formats: JPG, JPEG, PNG, and WebP up to 10 MB.
            </p>
          </div>
          <Link
            to="/editor"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-neutral-800"
          >
            <span>Go to Editor Workspace</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>
      </div>
    </DashboardLayout>
  );
}
