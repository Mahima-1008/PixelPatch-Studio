import { useNavigate } from 'react-router-dom';
import { FolderOpen, Plus } from 'lucide-react';
import { EmptyState } from '../common/EmptyState.jsx';

export function RecentProjects({ projects = [] }) {
  const navigate = useNavigate();

  return (
    <section aria-labelledby="recent-projects-heading" className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2
            id="recent-projects-heading"
            className="text-sm font-semibold text-neutral-900"
          >
            Recent Projects
          </h2>
          <p className="text-xs text-neutral-500">
            Your recently opened image correction sessions will appear here.
          </p>
        </div>
      </div>

      {projects.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No projects yet"
          description="Open the editor workspace to upload an image and preview it. Project history and cloud sync will be enabled in a later phase."
          action={
            <button
              type="button"
              onClick={() => navigate('/editor')}
              className="inline-flex items-center gap-2 rounded-lg bg-neutral-900 px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-neutral-800"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Create First Project</span>
            </button>
          }
        />
      ) : null}
    </section>
  );
}
