import { AppError } from '../middleware/errorMiddleware.js';

export function handleOriginalUpload(req, res) {
  if (!req.file) {
    throw new AppError('No image file provided.', 400);
  }

  const relativeUrl = `/uploads/originals/${req.file.filename}`;
  res.status(201).json({
    success: true,
    message: 'Original image uploaded successfully',
    data: {
      url: relativeUrl,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size,
    },
  });
}

export function handleExportUpload(req, res) {
  if (!req.file) {
    throw new AppError('No exported image file provided.', 400);
  }

  const relativeUrl = `/uploads/exports/${req.file.filename}`;
  res.status(201).json({
    success: true,
    message: 'Exported image uploaded successfully',
    data: {
      url: relativeUrl,
      filename: req.file.filename,
      mimetype: req.file.mimetype,
      size: req.file.size,
    },
  });
}
