const electron = require('electron');
const path = require('path');

const SIGNATURE = 'ZY1988';

let win = null;
let tray = null;
let alwaysOnTop = true;

const APP_DIR = __dirname;
const ICON_PATH = path.join(APP_DIR, 'assets', 'tray-icon.png');
const CORNER_MARGIN = 24; // 距屏幕右下角的留白（workArea 已排除任务栏）

// 统一的右下角坐标，启动 / 托盘复位 / 右键复位共用
function cornerPos() {
  const { screen } = electron;
  const work = screen.getPrimaryDisplay().workAreaSize;
  const [w, h] = win ? win.getSize() : [280, 550];
  return [Math.round(work.width - w - CORNER_MARGIN), Math.round(work.height - h - CORNER_MARGIN)];
}

function createWindow() {
  const { BrowserWindow } = electron;
  const w = 280;
  const h = 550; // 比立绘高，顶部/底部留更大缓冲，跳跃与气泡不会被窗口裁切
  const start = (() => {
    const { screen } = electron;
    const work = screen.getPrimaryDisplay().workAreaSize;
    return [Math.round(work.width - w - CORNER_MARGIN), Math.round(work.height - h - CORNER_MARGIN)];
  })();

  win = new BrowserWindow({
    width: w,
    height: h,
    x: start[0],
    y: start[1],
    transparent: true,
    frame: false,
    resizable: false,
    movable: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    hasShadow: false,
    fullscreenable: false,
    maximizable: false,
    minimizable: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(APP_DIR, 'preload.js')
    }
  });

  // 每次显示都强制回到右下角，避免被系统记住上次位置或休眠唤醒后偏移
  win.once('ready-to-show', () => {
    const [x, y] = cornerPos();
    win.setPosition(x, y);
    win.show();
  });

  win.loadFile(path.join(APP_DIR, 'desktop-pet.html'), { query: { native: '1' } });
  win.on('closed', () => { win = null; });
}

function buildTrayMenu() {
  const { Menu } = electron;
  return Menu.buildFromTemplate([
    { label: '猫耳桌宠 · ' + SIGNATURE, enabled: false },
    { type: 'separator' },
    { label: '显示 / 隐藏', click: () => {
        if (!win) return;
        if (win.isVisible()) win.hide(); else win.show();
      } },
    { label: alwaysOnTop ? '✓ 始终置顶' : '  始终置顶', click: () => {
        alwaysOnTop = !alwaysOnTop;
        if (win) win.setAlwaysOnTop(alwaysOnTop);
        tray.setContextMenu(buildTrayMenu());
      } },
    { label: '回到右下角', click: () => {
        if (!win) return;
        const [x, y] = cornerPos();
        win.setPosition(x, y);
        win.show();
      } },
    { type: 'separator' },
    { label: '退出桌宠', click: () => { electron.app.quit(); } }
  ]);
}

function createTray() {
  const { Tray, nativeImage } = electron;
  const icon = nativeImage.createFromPath(ICON_PATH);
  tray = new Tray(icon.isEmpty() ? nativeImage.createEmpty() : icon);
  tray.setToolTip('猫耳桌宠 · ' + SIGNATURE);
  tray.setContextMenu(buildTrayMenu());
  tray.on('click', () => {
    if (!win) return;
    if (win.isVisible()) win.hide(); else win.show();
  });
}

function registerIPC() {
  const { ipcMain, screen } = electron;

  ipcMain.on('pet-move-by', (event, dx, dy) => {
    if (!win) return;
    const [x, y] = win.getPosition();
    win.setPosition(Math.round(x + dx), Math.round(y + dy));
  });

  ipcMain.on('pet-set-position', (event, x, y) => {
    if (win) win.setPosition(Math.round(x), Math.round(y));
  });

  // 同步获取窗口位置，供拖拽起点计算抓取偏移（避免异步时序导致抖动）
  ipcMain.on('pet-get-pos-sync', (event) => {
    event.returnValue = win ? win.getPosition() : [0, 0];
  });

  ipcMain.on('pet-resize', (event, w, h) => {
    if (win) win.setSize(Math.round(w), Math.round(h));
  });

  ipcMain.on('pet-reset-corner', () => {
    if (!win) return;
    const [x, y] = cornerPos();
    win.setPosition(x, y);
  });

  ipcMain.handle('pet-get-state', () => {
    if (!win) return null;
    const [x, y] = win.getPosition();
    const [w, h] = win.getSize();
    const work = screen.getPrimaryDisplay().workAreaSize;
    return { x, y, w, h, workW: work.width, workH: work.height };
  });

  ipcMain.on('pet-hide', () => { if (win) win.hide(); });
  ipcMain.on('pet-quit', () => { electron.app.quit(); });
}

const gotLock = electron.app.requestSingleInstanceLock();
if (!gotLock) {
  electron.app.quit();
} else {
  electron.app.on('second-instance', () => {
    if (win) { win.show(); win.focus(); }
  });

  electron.app.whenReady().then(() => {
    registerIPC();
    createWindow();
    createTray();
  });
}

electron.app.on('window-all-closed', () => {
  // 托盘常驻，不因窗口关闭而退出
});
