import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ImagePlus } from 'lucide-react';
import { DashboardLayout } from '../layouts/DashboardLayout.jsx';
import { StatsOverview } from '../components/dashboard/StatsOverview.jsx';
import { RecentProjects } from '../components/dashboard/RecentProjects.jsx';
import { extractApiError, projectApi } from '../services/api.js';

export function DashboardPage() {
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadProjects = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const list = await projectApi.list();
      setProjects(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(extractApiError(err, 'Unable to load saved projects from server.'));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleRename = async (id, name) => {
    const updated = await projectApi.update(id, { name });
    setProjects((prev) =>
      prev.map((p) => (p._id === id ? { ...p, name: updated.name, updatedAt: updated.updatedAt } : p))
    );
  };

  const handleDelete = async (id) => {
    await projectApi.remove(id);
    setProjects((prev) => prev.filter((p) => p._id !== id));
  };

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
              Upload an image, detect text with Tesseract.js, replace copy on the canvas, and export full-resolution PNGs with automatic MongoDB persistence.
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

        <StatsOverview projects={projects} />

        <RecentProjects
          projects={projects}
          isLoading={isLoading}
          error={error}
          onRetry={loadProjects}
          onRename={handleRename}
          onDelete={handleDelete}
        />
      </div>
    </DashboardLayout>
  );
}
