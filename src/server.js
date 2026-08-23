import express from 'express';
import cors from 'cors';

// import { app } from 'electron';

import { registerBackupTestRoute } from './routes/backupTest.js';

// import { GET as templateRoutes } from './routes/backupTest.js';
import templateRoutes from './routes/templates/index.js';
import backupsRoutes from './routes/backups/index.js';
import awsRoutes from './routes/aws/index.js';

import { POST as fileDecryptPost } from './routes/file-decrypt/route';
import { POST as fileEncryptPost } from './routes/file-encrypt/route';

import { GET as installLocationGet } from './routes/install-location/route';
import { GET as documentsLocationGet } from './routes/documents-location/route';

import { GET as openBackupTemplatesGet } from './routes/open-backup-templates/route';
import { GET as openBackupsGet } from './routes/open-backups/route';
import { POST as openFolderPost } from './routes/open-folder/route';

const router = express.Router();

export function startServer(electronApp) {

    // return

    const app = express();
    const PORT = 3000;

    const appName = electronApp.getPath("exe");
    const appPath = electronApp.getAppPath();

    console.log(
        "We have made it this far", 
        "appName:", appName,
        "appPath:", appPath
    );

    try {
        app.use(cors());
        app.use(express.json({ limit: '10mb' }));
        app.use(express.urlencoded({ extended: true, limit: '10mb' }));
        app.use(express.text({ type: ['text/plain', 'application/*+json'] }));

        app.use((req, res, next) => {
            if (typeof req.body === 'string') {
                try {
                    req.body = JSON.parse(req.body);
                } catch {
                    // Keep the raw string if it is not valid JSON.
                }
            }

            next();
        });

        app.use('/', (req, res, next) => {
            console.log(`Incoming request: ${req.method} ${req.url}`);
            next();
        });

        app.use('/api/templates', templateRoutes);
        app.use('/api/backups', backupsRoutes);
        app.use('/api/aws', awsRoutes);

        app.post('/api/file-decrypt', fileDecryptPost);
        app.post('/api/file-encrypt', fileEncryptPost);

        app.get('/api/install-location', installLocationGet);
        app.get('/api/documents-location', documentsLocationGet);

        app.get('/api/open-backup-templates', openBackupTemplatesGet);
        app.get('/api/open-backups', openBackupsGet);
        app.post('/api/open-folder', openFolderPost);

        const server = app.listen(PORT, 'localhost', () => {
            console.log(`Express server listening on http://localhost:${PORT}`);
        });

        server.on('error', (err) => {
            console.error('Server error:', err);
        });

        return server;

    } catch (err) {
        console.error('Failed to start Express server:', err);
        throw err;
    }
}
