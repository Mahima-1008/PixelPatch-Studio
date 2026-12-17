import { Router } from 'express';
import { uploadExportMiddleware } from '../middleware/uploadMiddleware.js';
import {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  exportProject,
} from '../controllers/projectController.js';

const router = Router();

router.post('/', createProject);
router.get('/', getProjects);
router.get('/:id', getProjectById);
router.put('/:id', updateProject);
router.delete('/:id', deleteProject);
router.post('/:id/export', uploadExportMiddleware, exportProject);

export default router;
