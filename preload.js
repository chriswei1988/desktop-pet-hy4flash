const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('petAPI', {
  moveBy: (dx, dy) => ipcRenderer.send('pet-move-by', dx, dy),
  setPosition: (x, y) => ipcRenderer.send('pet-set-position', x, y),
  getPosSync: () => ipcRenderer.sendSync('pet-get-pos-sync'),
  resetCorner: () => ipcRenderer.send('pet-reset-corner'),
  resize: (w, h) => ipcRenderer.send('pet-resize', w, h),
  getState: () => ipcRenderer.invoke('pet-get-state'),
  hide: () => ipcRenderer.send('pet-hide'),
  quit: () => ipcRenderer.send('pet-quit'),
  isNative: true
});
