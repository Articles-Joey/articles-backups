import path from 'path';
import fs from 'fs';

export async function POST(req: any, res: any) {
  if (process.env.NODE_ENV !== 'development') {
    return res.status(403).json({ error: 'Not allowed in production' });
  }

  try {
    const { name } = req.body || {};

    console.log(req.body)

    if (!name || typeof name !== 'string') {
      return res.status(400).json({ error: 'Invalid name' });
    }

    const templatesDir = path.join(process.cwd(), 'backup-templates');
    const filePath = path.join(templatesDir, `${name}.json`);

    if (!fs.existsSync(templatesDir)) {
      fs.mkdirSync(templatesDir, { recursive: true });
    }

    if (fs.existsSync(filePath)) {
      return res.status(409).json({ error: 'Template already exists' });
    }

    const jsonContent = {
      name,
      locations: []
    };

    fs.writeFileSync(filePath, JSON.stringify(jsonContent, null, 2), 'utf-8');

    return res.json({ success: true, file: `${name}.json` });
  } catch (err: any) {
    console.error('Template creation error:', err);
    return res.status(500).json({ error: 'Failed to create template' });
  }
}
