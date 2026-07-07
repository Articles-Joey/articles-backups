import express from 'express';
import { POST as createBackup } from './create/route';
import { POST as deleteBackup } from './delete/route';
import { POST as compressBackup } from './compress/route';
import { POST as encryptBackup } from './encrypt/route';
import { GET as listBackups } from './list/route';
import { POST as starBackup } from './star/route';

const router = express.Router();

router.post('/create', createBackup);
router.post('/delete', deleteBackup);
router.post('/compress', compressBackup);
router.post('/encrypt', encryptBackup);
router.get('/list', listBackups);
router.post('/star', starBackup);

export default router;