import path from 'path';

export async function GET(req, res) {
  if (process.env.NODE_ENV !== 'development') {
    return res.status(403).json({ error: 'Only allowed in development' });
  }

  const folderPath = path.join(process.cwd(), 'backups');

  return res.json({ path: folderPath });
}