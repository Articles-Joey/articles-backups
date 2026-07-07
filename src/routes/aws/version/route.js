import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

export async function GET(req, res) {
  try {
    const command = `aws --version`;
    const { stdout, stderr } = await execAsync(command);
    if (stderr) {
      res.status(500).json({ error: stderr });
      return;
    }

    res.json({ success: true, data: stdout });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
}
