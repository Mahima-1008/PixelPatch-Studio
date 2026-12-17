import fs from 'node:fs/promises';
import path from 'node:path';
import mongoose from 'mongoose';
import { Project } from '../models/Project.js';
import { AppError } from '../middleware/errorMiddleware.js';
import { UPLOADS_ROOT } from '../middleware/uploadMiddleware.js';

export function assertValidObjectId(id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new AppError('Invalid project ID format.', 400);
  }
}

/**
 * Safely delete a relative /uploads/... asset file if it resides inside UPLOADS_ROOT.
 */
async function deleteUploadAsset(relativeAssetUrl) {
  if (!relativeAssetUrl || typeof relativeAssetUrl !== 'string') return;
  if (!relativeAssetUrl.startsWith('/uploads/')) return;

  const relativePath = relativeAssetUrl.replace(/^\/uploads\//, '');
  const resolved = path.resolve(UPLOADS_ROOT, relativePath);

  if (!resolved.startsWith(UPLOADS_ROOT + path.sep)) {
    return;
  }

  try {
    await fs.unlink(resolved);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.warn(`[assets] Could not remove file ${resolved}:`, err.message);
    }
  }
}

/**
 * Convert Mongoose Map-based regionEdits into plain objects for clean JSON output.
 */
export function serializeProject(projectDoc) {
  if (!projectDoc) return null;
  const obj = projectDoc.toObject({ flattenMaps: true });
  return obj;
}

export async function listProjects() {
  const projects = await Project.find()
    .sort({ updatedAt: -1 })
    .select('name originalImageUrl exportedImageUrl imageWidth imageHeight status ocrResults createdAt updatedAt')
    .lean();

  return projects.map((p) => ({
    ...p,
    ocrRegionCount: Array.isArray(p.ocrResults) ? p.ocrResults.length : 0,
  }));
}

export async function getProjectById(id) {
  assertValidObjectId(id);
  const project = await Project.findById(id);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }
  return serializeProject(project);
}

export async function createProject(payload) {
  const project = await Project.create({
    name: payload.name || 'Untitled Project',
    originalImageUrl: payload.originalImageUrl,
    imageWidth: payload.imageWidth,
    imageHeight: payload.imageHeight,
    status: payload.status || 'draft',
    ocrResults: Array.isArray(payload.ocrResults) ? payload.ocrResults : [],
    editState: payload.editState || { regionEdits: {}, cleanupStrokes: [] },
  });

  return serializeProject(project);
}

export async function updateProject(id, updates) {
  assertValidObjectId(id);
  const project = await Project.findById(id);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  if (typeof updates.name === 'string' && updates.name.trim()) {
    project.name = updates.name.trim();
  }

  if (updates.status) {
    project.status = updates.status;
  }

  if (Array.isArray(updates.ocrResults)) {
    project.ocrResults = updates.ocrResults;
  }

  if (updates.editState && typeof updates.editState === 'object') {
    if (updates.editState.regionEdits && typeof updates.editState.regionEdits === 'object') {
      project.editState.regionEdits = updates.editState.regionEdits;
    }
    if (Array.isArray(updates.editState.cleanupStrokes)) {
      project.editState.cleanupStrokes = updates.editState.cleanupStrokes;
    }
  }

  await project.save();
  return serializeProject(project);
}

export async function recordProjectExport(id, exportedImageUrl) {
  assertValidObjectId(id);
  const project = await Project.findById(id);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  const previousExportUrl = project.exportedImageUrl;
  project.exportedImageUrl = exportedImageUrl;
  project.status = 'exported';
  await project.save();

  if (previousExportUrl && previousExportUrl !== exportedImageUrl) {
    await deleteUploadAsset(previousExportUrl);
  }

  return serializeProject(project);
}

export async function deleteProject(id) {
  assertValidObjectId(id);
  const project = await Project.findByIdAndDelete(id);
  if (!project) {
    throw new AppError('Project not found.', 404);
  }

  await Promise.all([
    deleteUploadAsset(project.originalImageUrl),
    deleteUploadAsset(project.exportedImageUrl),
  ]);

  return { id: project._id.toString() };
}
