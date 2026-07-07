import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function GET(req, res) {
  try {
    // Accept params from query or body
    let localPath = req.query && req.query.localPath ? req.query.localPath : (req.body && req.body.localPath);
    let s3Uri = req.query && req.query.s3Uri ? req.query.s3Uri : (req.body && req.body.s3Uri);
    let templatePath = req.query && req.query.templatePath ? req.query.templatePath : (req.body && req.body.templatePath) || '';

    if (!localPath || !s3Uri) {
      res.status(400).json({ error: 'Missing localPath or s3Uri' });
      return;
    }

    // Normalize slashes
    localPath = localPath.replace(/\\/g, '/');
    s3Uri = s3Uri.replace(/\\/g, '/');

    // Ensure s3Uri starts with s3://
    if (!s3Uri.startsWith('s3://')) {
      res.status(400).json({ error: 'Must start with s3://' });
      return;
    }

    const command = `aws s3 cp "${localPath}" "${s3Uri}${templatePath.replace(/\\/g, '/')}" --recursive`;
    const { stdout, stderr } = await execAsync(command);

    if (stderr) {
      res.status(500).json({ error: stderr });
      return;
    }

    res.json({ success: true, output: stdout });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
