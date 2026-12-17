import { Link } from 'react-router-dom';
import { ArrowRight, ImagePlus } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout.jsx';
import { StatsOverview } from '../components/dashboard/StatsOverview.jsx';
import { RecentProjects } from '../components/dashboard/RecentProjects.jsx';

export function DashboardPage() {
  return (
    <DashboardLayout
      title="Dashboard"
      subtitle="Overview of your OCR-assisted image text correction workspace"
    >
      <div className="mx-auto max-w-5xl space-y-8">
        {/* Quick Start Banner */}
        <section className="flex flex-col justify-between gap-4 rounded-xl border border-neutral-200 bg-white p-6 shadow-2xs sm:flex-row sm:items-center">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-neutral-900">
              Welcome to PixelPatch Studio
            </h2>
            <p className="max-w-xl text-sm text-neutral-600">
              Upload an image in the workspace to inspect it on the canvas. OCR text detection and typography editing controls will connect in upcoming phases.
            </p>
          </div>
          <Link
            to="/editor"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-neutral-900 px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-neutral-800"
          >
            <ImagePlus className="h-4 w-4" />
            <span>Open Editor</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>

        <StatsOverview />
        <RecentProjects projects={[]} />
      </div>
    </DashboardLayout>
  );
}
