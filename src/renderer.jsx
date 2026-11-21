/**
 * This file will automatically be loaded by vite and run in the "renderer" context.
 * To learn more about the differences between the "main" and the "renderer" context in
 * Electron, visit:
 *
 * https://electronjs.org/docs/tutorial/process-model
 *
 * By default, Node.js integration in this file is disabled. When enabling Node.js integration
 * in a renderer process, please be aware of potential security implications. You can read
 * more about security risks here:
 *
 * https://electronjs.org/docs/tutorial/security
 *
 * To enable Node.js integration in this file, open up `main.js` and enable the `nodeIntegration`
 * flag:
 *
 * ```
 *  // Create the browser window.
 *  mainWindow = new BrowserWindow({
 *    width: 800,
 *    height: 600,
 *    webPreferences: {
 *      nodeIntegration: true
 *    }
 *  });
 * ```
 */

const NOTIFICATION_TITLE = "Backups Service";
const NOTIFICATION_BODY = "Backups service is running!.";
const CLICK_MESSAGE = "Notification clicked!";

if (window.electronAPI && "Notification" in window) {
    try {
        new window.Notification(NOTIFICATION_TITLE, {
            body: NOTIFICATION_BODY,
        }).onclick = () => {
            console.log(CLICK_MESSAGE);
        };
    } catch (error) {
        console.warn(
            "Could not display the startup notification:",
            error.message,
        );
    }
}

console.log(
    '👋 This message is being logged by "renderer.js", included via Vite',
);

// Add this to the end of the existing file
import "./app.jsx";
