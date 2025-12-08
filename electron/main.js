import { app, BrowserWindow, Menu, Tray } from 'electron';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

let __dirname = path.dirname(fileURLToPath(import.meta.url));

let mainWindow;
let tray;
let nextProcess;

function waitForServer(url, timeout = 30000) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const check = () => {
      fetch(url)
        .then(res => res.ok ? resolve() : setTimeout(check, 1000))
        .catch(() => {
          if (Date.now() - start > timeout) reject(new Error('Timeout waiting for server'));
          else setTimeout(check, 1000);
        });
    };
    check();
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 300,
    icon: path.join(__dirname, 'icon.png'),
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
  });

  mainWindow.setMenuBarVisibility(false);
  // Wait for Next.js server before loading
  waitForServer('http://localhost:3000').then(() => {
    mainWindow.loadURL('http://localhost:3000');
  }).catch(() => {
    mainWindow.loadURL('data:text/html,<h2>Failed to start Next.js server</h2>');
  });

  mainWindow.on('close', (event) => {
    if (!app.isQuiting) {
      event.preventDefault();
      mainWindow.hide();
    }
    return false;
  });

  tray = new Tray(path.join(__dirname, 'icon.png'));
  const trayMenu = Menu.buildFromTemplate([
    {
      label: 'Show App',
      click: () => {
        mainWindow.show();
        mainWindow.focus();
      }
    },
    {
      label: 'Quit',
      click: () => {
        app.isQuiting = true;
        tray.destroy();
        if (nextProcess) nextProcess.kill();
        app.quit();
      }
    }
  ]);
  tray.setToolTip('My Electron App');
  tray.setContextMenu(trayMenu);
  tray.on('double-click', () => {
    mainWindow.show();
    mainWindow.focus();
  });
}

app.whenReady().then(() => {
  // Start Next.js server
  nextProcess = spawn('npm', ['run', 'start'], {
    cwd: path.join(__dirname, '..'),
    shell: true,
    stdio: 'inherit',
  });
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  } else {
    mainWindow.show();
  }
});

app.on('quit', () => {
  if (nextProcess) nextProcess.kill();
});