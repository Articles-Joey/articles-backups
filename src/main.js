import { app, BrowserWindow, session, ipcMain, Tray, Menu, nativeImage, shell } from 'electron';
import * as path from 'path';
import started from 'electron-squirrel-startup';
import { startServer } from './server.js';
import { updateElectronApp } from 'update-electron-app'

// import imgUrl from '../public/assets/articles-media-logo.jpg';
// import appIconPath from '../public/logo.ico';

// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (started) {
  app.quit();
}

// if (process.platform === 'win32') {
//   app.setAppUserModelId('com.yourcompany.yourappname'); 
// }

const appName = app.getPath("exe");
const appPath = app.getAppPath();

updateElectronApp();

// Auto-start IPC handlers
ipcMain.handle('get-autostart-settings', () => {
  const settings = app.getLoginItemSettings();
  return settings.openAtLogin;
});

ipcMain.handle('set-autostart-settings', (event, openAtLogin) => {
  app.setLoginItemSettings({
    openAtLogin: openAtLogin,
    path: app.getPath('exe'), // Optional: helps ensure correct path on Windows
  });
  return app.getLoginItemSettings().openAtLogin;
});

// Handle the request from React
ipcMain.handle('get-system-data', async (event, argumentFromReact) => {
  // You can read files, query databases, or run Node.js code here
  console.log("Arguments received from React:", argumentFromReact); 

  let finalData = {
    electronApp: app,
    appPath,
    appName,
    platform: process.platform,
    arch: process.arch,
  }
  
  return JSON.stringify(finalData); // This will be sent back to the React frontend
});

// console.log('👋 appIconPath', appIconPath);
console.log('path', path.join(appPath, 'src/logo-small.png'));
let setIcon = path.join(appPath, 'src/logo-small.png');

let tray = null;
let mainWindow = null;

const createWindow = () => {
  // Create the browser window.
  mainWindow = new BrowserWindow({
    autoHideMenuBar: true,
    width: 800,
    height: 600,
    icon: setIcon, // Set window icon
    // icon: __dirname + 'src/logo-small.png',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
    // titleBarStyle: 'hidden',
    ...(process.platform !== 'darwin' ? { titleBarOverlay: true } : {}),
    titleBarOverlay: {
      color: '#2f3241',
      symbolColor: '#74b1be',
      height: 50
    }
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    // Prevent Electron from opening a new BrowserWindow instance
    // and instead open the URL in the user's default browser
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // mainWindow.setIcon(appIconPath.src)

  // and load the index.html of the app.
  if (MAIN_WINDOW_VITE_DEV_SERVER_URL) {
    // mainWindow.loadURL('https://github.com')
    mainWindow.loadURL(MAIN_WINDOW_VITE_DEV_SERVER_URL);
    // Open the DevTools.
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, `../renderer/${MAIN_WINDOW_VITE_NAME}/index.html`));
  }

  // Minimize to tray logic
  mainWindow.on('minimize', (event) => {
    event.preventDefault();
    mainWindow.hide();
  });

  mainWindow.on('close', (event) => {
    if (!app.isQuiting) {
      event.preventDefault();
      mainWindow.hide();
    }
    return false;
  });
};

function createTray() {
  // Use the same icon for tray as main window
  // const icon = nativeImage.createFromPath(path.join(__dirname, 'public/logo-small.png'));
  // const icon = appIconPath;
  tray = new Tray(
    nativeImage.createFromPath(setIcon)
  );
  // tray = new Tray(path.join(__dirname, 'logo-small.png'));
  const contextMenu = Menu.buildFromTemplate([
    {
      label: 'Show App',
      click: function () {
        mainWindow.show();
      }
    },
    {
      label: 'GitHub',
      click: function () {
        shell.openExternal('https://github.com/Articles-Joey/articles-backups'); // Replace with your repo URL
      }
    },
    {
      label: 'Quit',
      click: function () {
        app.isQuiting = true;
        app.quit();
      }
    }
  ]);
  tray.setToolTip('Articles Backups');
  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => {
    mainWindow.show();
  });
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {

  app.setAppUserModelId(process.execPath)

  // Start the Express backend
  startServer(app);

  // session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
  //   callback({
  //     responseHeaders: Object.assign({
  //       "Content-Security-Policy": ["default-src 'self'"]
  //     }, details.responseHeaders)
  //   });
  // });

  const ONE_HOUR_MS = 3600000;
  const ONE_MINUTE_MS = 60000;

  function runHourlyTask() {
    console.log('Running hourly maintenance...');
  }
  setInterval(runHourlyTask, ONE_HOUR_MS);

  function runMinuteTask() {
    console.log('Running minute maintenance...');
  }
  setInterval(runMinuteTask, ONE_MINUTE_MS);

  createTray(); // Always create tray on startup
  createWindow();

  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });

});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.
