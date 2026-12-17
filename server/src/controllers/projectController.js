import { asyncHandler } from '../utils/asyncHandler.js';
import { AppError } from '../middleware/errorMiddleware.js';
import * as projectService from '../services/projectService.js';

export const createProject = asyncHandler(async (req, res) => {
  const { name, originalImageUrl, imageWidth, imageHeight, status, ocrResults, editState } =
    req.body;

  if (!originalImageUrl || !imageWidth || !imageHeight) {
    throw new AppError(
      'originalImageUrl, imageWidth, and imageHeight are required.',
      400
    );
  }

  const project = await projectService.createProject({
    name,
    originalImageUrl,
    imageWidth: Number(imageWidth),
    imageHeight: Number(imageHeight),
    status,
    ocrResults,
    editState,
  });

  res.status(201).json({
    success: true,
    message: 'Project created successfully',
    data: project,
  });
});

export const getProjects = asyncHandler(async (_req, res) => {
  const projects = await projectService.listProjects();
  res.status(200).json({
    success: true,
    message: 'Projects retrieved successfully',
    data: projects,
  });
});

export const getProjectById = asyncHandler(async (req, res) => {
  const project = await projectService.getProjectById(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Project retrieved successfully',
    data: project,
  });
});

export const updateProject = asyncHandler(async (req, res) => {
  const project = await projectService.updateProject(req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Project saved successfully',
    data: project,
  });
});

export const deleteProject = asyncHandler(async (req, res) => {
  const deleted = await projectService.deleteProject(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Project deleted successfully',
    data: deleted,
  });
});

export const exportProject = asyncHandler(async (req, res) => {
  let exportedImageUrl = req.body?.exportedImageUrl;

  if (req.file) {
    exportedImageUrl = `/uploads/exports/${req.file.filename}`;
  } else if (
    typeof exportedImageUrl !== 'string' ||
    !exportedImageUrl.startsWith('/uploads/exports/') ||
    exportedImageUrl.includes('..')
  ) {
    throw new AppError(
      'Valid exported image file or /uploads/exports/ path is required.',
      400
    );
  }

  const project = await projectService.recordProjectExport(
    req.params.id,
    exportedImageUrl
  );

  res.status(200).json({
    success: true,
    message: 'Project export saved successfully',
    data: project,
  });
});
