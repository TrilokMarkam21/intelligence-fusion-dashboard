import { Router } from 'express';
import { getItem, listItems, summary } from '../controllers/intelligenceController.js';
import { requireAuthOrApiKey } from '../middleware/security.js';

const router = Router();

router.use(requireAuthOrApiKey);
router.get('/', listItems);
router.get('/summary', summary);
router.get('/:type/:id', getItem);

export default router;
