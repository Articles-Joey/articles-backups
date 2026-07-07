import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function GET(req, res) {
  try {
    // Accept s3Uri from query (`?s3Uri=...`) or body as fallback
    let s3Uri = req.query && req.query.s3Uri ? req.query.s3Uri : (req.body && req.body.s3Uri);
    if (!s3Uri) {
      res.status(400).json({ error: 'Missing s3Uri' });
      return;
    }
    // Normalize slashes
    s3Uri = s3Uri.replace(/\\/g, '/');
    // Ensure s3Uri starts with s3://
    if (!s3Uri.startsWith('s3://')) {
      res.status(400).json({ error: 'Must start with s3://' });
      return;
    }
    // Extract bucket name from s3Uri
    const match = s3Uri.match(/^s3:\/\/([^\/]+)\/?(.*)$/);
    if (!match) {
      res.status(400).json({ error: 'Invalid s3Uri format' });
      return;
    }
    const bucket = match[1];
    const prefix = match[2] || '';
    // Use aws s3api list-objects-v2 for JSON output
    let command = `aws s3api list-objects-v2 --bucket "${bucket}" --output json`;
    if (prefix) {
      command += ` --prefix "${prefix}"`;
    }
    const { stdout, stderr } = await execAsync(command);
    if (stderr) {
      res.status(500).json({ error: stderr });
      return;
    }
    let data;
    try {
      data = JSON.parse(stdout);
    } catch (e) {
      res.status(500).json({ error: 'Failed to parse AWS output as JSON' });
      return;
    }
    const files = (data.Contents || []).filter(obj => !obj.Key.endsWith('/')).map(obj => ({
      key: obj.Key,
      lastModified: obj.LastModified,
      size: obj.Size,
      sizeUnit: 'bytes'
    }));
    res.json({ success: true, files });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
