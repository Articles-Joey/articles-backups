// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts
import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {

  getAutostartSettings: () => ipcRenderer.invoke('get-autostart-settings'),
  setAutostartSettings: (enable) => ipcRenderer.invoke('set-autostart-settings', enable),

  fetchSystemData: (param) => ipcRenderer.invoke('get-system-data', param)

});
