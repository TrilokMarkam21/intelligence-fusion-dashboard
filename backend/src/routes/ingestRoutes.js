import { Router } from 'express';
import { ingestMongo, ingestS3, uploadFiles } from '../controllers/ingestController.js';
import { requireApiKey } from '../middleware/security.js';
import { upload } from '../middleware/upload.js';

const router = Router();

router.post('/upload', requireApiKey, upload.array('files', 12), uploadFiles);
router.post('/s3', requireApiKey, ingestS3);
router.post('/mongodb', requireApiKey, ingestMongo);

export default router;

