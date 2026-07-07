import { exec } from 'child_process';
import path from 'path';

export async function POST(req, res) {
    if (process.env.NODE_ENV !== 'development') {
        return res.status(403).json({ error: 'Only allowed in development' });
    }

    const { folderPath } = req.body || {};

    if (!folderPath) {
        return res.status(400).json({ error: 'Need folderPath' });
    }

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