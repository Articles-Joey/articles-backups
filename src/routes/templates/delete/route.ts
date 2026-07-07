import path from 'path';
import fs from 'fs';

export async function POST(req: any, res: any) {
  if (process.env.NODE_ENV !== 'development') {
    return res.status(403).json({ error: 'Not allowed in production' });
  }

  try {
    const { fileName } = req.body || {};

    if (!fileName || typeof fileName !== 'string') {
      return res.status(400).json({ error: 'Invalid file name' });
    }

    const templatesDir = path.join(process.cwd(), 'backup-templates');
    const normalizedTemplatesDir = path.resolve(templatesDir);
    const normalizedFilePath = path.resolve(templatesDir, fileName);

    if (!normalizedFilePath.startsWith(normalizedTemplatesDir + path.sep) && normalizedFilePath !== normalizedTemplatesDir) {
      return res.status(400).json({ error: 'Invalid file path' });
    }

    if (!fs.existsSync(normalizedFilePath)) {
      return res.status(404).json({ error: 'File does not exist' });
    }

    fs.unlinkSync(normalizedFilePath);

    return res.json({ success: true, deleted: fileName });
  } catch (err: any) {
    console.error('Delete file error:', err);
    return res.status(500).json({ error: 'Failed to delete file' });
  }
}
