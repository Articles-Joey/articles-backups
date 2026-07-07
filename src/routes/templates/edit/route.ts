import path from 'path';
import fs from 'fs';

export async function POST(req: any, res: any) {
    if (process.env.NODE_ENV !== 'development') {
        return res.status(403).json({ error: 'Not allowed in production' });
    }

    try {
        const { fileName, locations, schedule_frequency, schedule_time } = req.body || {};

        if (!fileName || typeof fileName !== 'string') {
            return res.status(400).json({ error: 'Invalid input' });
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

        let currentData: Record<string, any> = {};
        try {
            currentData = JSON.parse(fs.readFileSync(normalizedFilePath, 'utf-8'));
        } catch (err) {
            return res.status(500).json({ error: 'Invalid JSON content' });
        }

        if (Array.isArray(locations)) {
            currentData.locations = locations;
        }

        if (schedule_frequency) {
            currentData.schedule_frequency = schedule_frequency;
        }

        if (schedule_time) {
            currentData.schedule_time = schedule_time;
        }

        fs.writeFileSync(normalizedFilePath, JSON.stringify(currentData, null, 2), 'utf-8');

        return res.json({ success: true, file: fileName });
    } catch (err: any) {
        console.error('Update error:', err);
        return res.status(500).json({ error: 'Failed to update locations' });
    }
}
