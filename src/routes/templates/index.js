import express from 'express';
import { POST as createTemplate } from './create/route';
import { POST as deleteTemplate } from './delete/route';
import { POST as editTemplate } from './edit/route';
import { GET as listTemplates } from './list/route';

const router = express.Router();

router.post('/create', createTemplate);
router.post('/delete', deleteTemplate);
router.post('/edit', editTemplate);
router.get('/list', listTemplates);

export default router;