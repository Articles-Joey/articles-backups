import express from 'express';
import cors from 'cors';
import { registerBackupTestRoute } from './routes/backupTest.js';

export function startServer() {
    const app = express();
    const PORT = 3000;

    app.use(cors());
    app.use(express.json());

    app.get('/api/test', (req, res) => {
        console.log('Received request for /api/test');
        res.json({
            success: true,
            message: 'Hello from Electron Backend!',
            timestamp: new Date().toISOString()
        });
    });

    // Register backup-test route
    registerBackupTestRoute(app);

    const server = app.listen(PORT, () => {
        console.log(`Express server listening on http://localhost:${PORT}`);
    });

    return server;
}
