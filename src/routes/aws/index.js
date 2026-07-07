import express from 'express';
// import { POST as deletePost } from './delete/route';
import { GET as listGet } from './list/route';
import { GET as uploadGet } from './upload/route';
import { GET as versionGet } from './version/route';

const router = express.Router();

// router.post('/delete', deletePost);
router.get('/list', listGet);
router.get('/upload', uploadGet);
router.get('/version', versionGet);

export default router;