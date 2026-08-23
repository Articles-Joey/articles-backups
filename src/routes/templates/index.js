import express from 'express';
import { POST as createTemplate } from './create/route.js';
import { POST as deleteTemplate } from './delete/route.js';
import { POST as editTemplate } from './edit/route.js';
import { GET as listTemplates } from './list/route.js';

const router = express.Router();

router.post('/create', createTemplate);
router.post('/delete', deleteTemplate);
router.post('/edit', editTemplate);
router.get('/list', listTemplates);

export default router;