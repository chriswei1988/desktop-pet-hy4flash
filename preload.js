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
  enqueueTask: (text, meta) => ipcRenderer.send('chat-enqueue', text, meta),
  onEnqueueResult: (cb) => ipcRenderer.on('chat-enqueue-result', (_e, result) => cb(result)),
  triggerWorkBuddy: (text, meta) => ipcRenderer.send('wb-trigger', text, meta),
  onTriggerResult: (cb) => ipcRenderer.on('wb-trigger-result', (_e, result) => cb(result)),
  gatewayStatus: () => ipcRenderer.invoke('wb-gateway-status'),
  loadDailyTasks: () => ipcRenderer.invoke('daily-tasks-load'),
  saveDailyTasks: (tasks) => ipcRenderer.invoke('daily-tasks-save', tasks),
  isNative: true
});
