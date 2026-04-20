import { Router } from 'express';
import { getItem, listItems, summary } from '../controllers/intelligenceController.js';

const router = Router();

router.get('/', listItems);
router.get('/summary', summary);
router.get('/:type/:id', getItem);

export default router;

