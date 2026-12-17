import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FolderOpen,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  ExternalLink,
  Download,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { EmptyState } from '../common/EmptyState.jsx';
import { StatusBadge } from '../common/StatusBadge.jsx';
import { resolveAssetUrl } from '../../services/api.js';

const STATUS_META = {
  draft: { label: 'Draft', tone: 'neutral' },
  ocr_completed: { label: 'OCR Ready', tone: 'info' },
  edited: { label: 'Edited', tone: 'warning' },
  exported: { label: 'Exported', tone: 'success' },
};

function formatRelativeDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function RecentProjects({
  projects = [],
  isLoading,
  error,
  onRetry,
  onRename,
  onDelete,
}) {
  const navigate = useNavigate();
  const [editingId, setEditingId] = useState(null);
  const [draftName, setDraftName] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const startRename = (project) => {
    setEditingId(project._id);
    setDraftName(project.name);
  };

  const submitRename = async (id) => {
    if (!draftName.trim()) return;
    await onRename(id, draftName.trim());
    setEditingId(null);
  };

  const handleDelete = async (project) => {
    const confirmed = window.confirm(
      `Delete "${project.name}"? This will also remove its uploaded and exported images.`
    );
    if (!confirmed) return;
    setDeletingId(project._id);
    try {
      await onDelete(project._id);
    } finally {
      setDeletingId(null);
    }
  };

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
            Reopen any saved workspace to continue editing from its last state.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
          aria-label="Loading saved projects"
        >
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-2xs"
            >
              <div className="h-36 animate-pulse bg-neutral-100" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-neutral-200" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-neutral-100" />
                <div className="flex justify-between border-t border-neutral-100 pt-3">
                  <div className="h-7 w-16 animate-pulse rounded-lg bg-neutral-200" />
                  <div className="h-7 w-14 animate-pulse rounded-lg bg-neutral-100" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700"
        >
          <span className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </span>
          <button
            type="button"
            onClick={onRetry}
            className="rounded-md border border-red-200 bg-white px-2.5 py-1 font-medium text-red-700 hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No projects yet"
          description="Open the editor workspace to upload an image, detect text, and save your first project."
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
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => {
            const statusMeta = STATUS_META[project.status] || STATUS_META.draft;
            const isEditing = editingId === project._id;
            const isDeleting = deletingId === project._id;

            return (
              <article
                key={project._id}
                className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-2xs transition-shadow hover:shadow-xs"
              >
                <div
                  onClick={() => navigate(`/editor/${project._id}`)}
                  className="canvas-checkerboard relative h-36 cursor-pointer overflow-hidden border-b border-neutral-200"
                >
                  <img
                    src={resolveAssetUrl(project.originalImageUrl)}
                    alt={project.name}
                    className="h-full w-full object-contain"
                    loading="lazy"
                  />
                  {project.exportedImageUrl && (
                    <span
                      title="Exported PNG available"
                      className="absolute right-2 bottom-2 inline-flex items-center gap-1 rounded-md bg-neutral-900/80 px-2 py-0.5 text-[10px] font-medium text-white"
                    >
                      <Download className="h-2.5 w-2.5" />
                      <span>Exported</span>
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div className="space-y-2">
                    {isEditing ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={draftName}
                          onChange={(e) => setDraftName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') submitRename(project._id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          autoFocus
                          className="min-w-0 flex-1 rounded-md border border-neutral-300 px-2 py-1 text-xs font-medium text-neutral-900 focus:border-neutral-900 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => submitRename(project._id)}
                          className="rounded p-1 text-emerald-600 hover:bg-emerald-50"
                          aria-label="Save name"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="rounded p-1 text-neutral-500 hover:bg-neutral-100"
                          aria-label="Cancel rename"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-start justify-between gap-2">
                        <h3
                          className="truncate text-sm font-semibold text-neutral-900"
                          title={project.name}
                        >
                          {project.name}
                        </h3>
                        <StatusBadge tone={statusMeta.tone}>
                          {statusMeta.label}
                        </StatusBadge>
                      </div>
                    )}

                    <p className="text-[11px] text-neutral-500">
                      Updated {formatRelativeDate(project.updatedAt)} ·{' '}
                      {project.imageWidth}×{project.imageHeight}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-neutral-100 pt-3">
                    <button
                      type="button"
                      onClick={() => navigate(`/editor/${project._id}`)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-neutral-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-neutral-800"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>Open</span>
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startRename(project)}
                        aria-label={`Rename ${project.name}`}
                        title="Rename project"
                        className="rounded-md p-1.5 text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(project)}
                        disabled={isDeleting}
                        aria-label={`Delete ${project.name}`}
                        title="Delete project"
                        className="rounded-md p-1.5 text-neutral-500 hover:bg-red-50 hover:text-red-600 disabled:opacity-40"
                      >
                        {isDeleting ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
