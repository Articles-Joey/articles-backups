import { exec } from 'child_process';
import { promisify } from 'util';
import path from 'path';
import fs from 'fs';

const execAsync = promisify(exec);

function getFolderSize(folderPath: string): number {
  let totalSize = 0;

  function walk(dir: string) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      const fullPath = path.join(dir, file);
      const stat = fs.statSync(fullPath);
      if (stat.isDirectory()) {
        walk(fullPath);
      } else {
        totalSize += stat.size;
      }
    }
  }

  walk(folderPath);
  return totalSize;
}

export async function POST(req: any, res: any) {
  if (process.env.NODE_ENV !== 'development') {
    return res.status(403).json({ error: 'Not allowed in production' });
  }

  try {
    const { folderPath } = req.body || {};

    if (!folderPath || typeof folderPath !== 'string') {
      return res.status(400).json({ error: 'Invalid folder path' });
    }

    const baseDir = process.cwd();
    const resolvedPath = path.resolve(baseDir, folderPath);
    const detailsPath = path.join(resolvedPath, 'details.json');
    const encryptedVolumePath = path.join(resolvedPath, 'encrypted.vc');

    if (!resolvedPath.startsWith(baseDir + path.sep) && resolvedPath !== baseDir) {
      return res.status(400).json({ error: 'Path is outside the project directory' });
    }

    if (!fs.existsSync(resolvedPath) || !fs.lstatSync(resolvedPath).isDirectory()) {
      return res.status(404).json({ error: 'Folder does not exist' });
    }

    let details: Record<string, any> = {};
    if (fs.existsSync(detailsPath)) {
      try {
        details = JSON.parse(fs.readFileSync(detailsPath, 'utf-8'));
      } catch (err) {
        console.warn('Failed to parse details.json:', err);
      }
    }

    const isEncrypted = !!details.encrypted;

    if (isEncrypted) {
      return res.json({ success: true, action: 'Already encrypted' });
    }

    const veracryptFormat = '"C:\\Program Files\\VeraCrypt\\VeraCrypt Format.exe"';
    const veracryptLocation = '"F:\\My Documents\\Sites\\articles-backups\\backups\\My Documents\\2025-06-03_20-08-48"';
    const createCommand = `${veracryptFormat} /create ${veracryptLocation} /size "200M" /password test /encryption AES /hash sha-512 /filesystem exFAT /pim 0 /silent /force`;

    await execAsync(createCommand);

    details.encrypted = true;
    fs.writeFileSync(detailsPath, JSON.stringify(details, null, 2), 'utf-8');

    return res.json({
      success: true,
      action: 'Encrypted with VeraCrypt',
      volume: encryptedVolumePath
    });
  } catch (err: any) {
    console.error('Encryption error:', err);
    return res.status(500).json({ error: 'Failed to encrypt folder' });
  }
}
