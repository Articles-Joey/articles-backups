import { exec } from 'child_process';
import path from 'path';

export async function GET(req, res) {
  if (process.env.NODE_ENV !== 'development') {
    return res.status(403).json({ error: 'Only allowed in development' });
  }

  const folderPath = path.join(process.cwd(), 'backup-templates');

  const openCommand = process.platform === 'win32'
    ? `start "" "${folderPath}"`
    : process.platform === 'darwin'
    ? `open "${folderPath}"`
    : `xdg-open "${folderPath}"`;

  exec(openCommand, (err) => {
    if (err) {
      console.error('Failed to open folder:', err);
    }
  });

  return res.json({ success: true, opened: folderPath });
}