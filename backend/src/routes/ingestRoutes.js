import { Router } from 'express';
import { ingestMongo, ingestS3, uploadFiles } from '../controllers/ingestController.js';
import { requireAuthOrApiKey } from '../middleware/security.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.post('/upload', requireAuthOrApiKey, upload.array('files', 12), uploadFiles);
router.post('/s3', requireAuthOrApiKey, ingestS3);
router.post('/mongodb', requireAuthOrApiKey, ingestMongo);

export default router;
