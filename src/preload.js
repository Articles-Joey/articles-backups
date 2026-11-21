// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts
import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("electronAPI", {
    getApiUrl: () => ipcRenderer.invoke("get-api-url"),
    openInBrowser: () => ipcRenderer.invoke("open-in-browser"),
    restartApplication: () => ipcRenderer.invoke("restart-application"),
    quitApplication: () => ipcRenderer.invoke("quit-application"),
    getThemeIconSource: (theme) =>
        ipcRenderer.invoke("get-theme-icon-source", theme),
    setThemeIcon: (payload) => ipcRenderer.invoke("set-theme-icon", payload),
    getConfigurationToken: () => ipcRenderer.invoke("get-configuration-token"),
    getAutostartSettings: () => ipcRenderer.invoke("get-autostart-settings"),
    setAutostartSettings: (enable) =>
        ipcRenderer.invoke("set-autostart-settings", enable),
});
