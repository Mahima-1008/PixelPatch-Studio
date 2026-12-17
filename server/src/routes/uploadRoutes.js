import { Router } from 'express';
import {
  uploadOriginalMiddleware,
  uploadExportMiddleware,
} from '../middleware/uploadMiddleware.js';
import {
  handleOriginalUpload,
  handleExportUpload,
} from '../controllers/uploadController.js';

const router = Router();

router.post('/original', uploadOriginalMiddleware, handleOriginalUpload);
router.post('/export', uploadExportMiddleware, handleExportUpload);

export default router;
