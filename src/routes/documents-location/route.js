import path from 'path';
import os from 'os';

export async function GET(req, res) {

  const documentsDir = path.join(os.homedir(), 'Documents');
  console.log(`Documents directory: ${documentsDir}`);

  return res.json({
    path: documentsDir
  });
}