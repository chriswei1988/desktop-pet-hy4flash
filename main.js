const electron = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');

const SIGNATURE = 'ZY1988';

let win = null;
let tray = null;
let alwaysOnTop = true;

const APP_DIR = __dirname;
const ICON_PATH = path.join(APP_DIR, 'assets', 'tray-icon.png');
const TASK_QUEUE_PATH = path.join(APP_DIR, 'workbuddy-task-queue.jsonl');
const DAILY_TASKS_PATH = path.join(APP_DIR, 'daily-tasks.json');
const GATEWAY_PATH = path.join(APP_DIR, 'wb-gateway.json');
const CORNER_MARGIN = 24; // 距屏幕右下角的留白（workArea 已排除任务栏）

// 读取 WorkBuddy 本地网关连接信息（优先运行时环境变量，其次会话写入的配置文件）
// 目的：桌宠点击后直接 POST /api/v1/runs 让当前 WorkBuddy 会话立即执行，无需任何定时器
function getGateway() {
  let endpoint = '';
  let token = '';
  let sessionId = '';
  // 1) 从进程环境读取（桌宠若从 WorkBuddy 会话内启动会继承）
  if (process.env.CODEBUDDY_GATEWAY_HOST && process.env.CODEBUDDY_GATEWAY_PORT) {
    endpoint = 'http://' + process.env.CODEBUDDY_GATEWAY_HOST + ':' + process.env.CODEBUDDY_GATEWAY_PORT;
  }
  if (process.env.CODEBUDDY_GATEWAY_PASSWORD) token = process.env.CODEBUDDY_GATEWAY_PASSWORD;
  // 2) 从会话写入的配置文件读取
  try {
    if (fs.existsSync(GATEWAY_PATH)) {
      const cfg = JSON.parse(fs.readFileSync(GATEWAY_PATH, 'utf8'));
      if (!endpoint && cfg.endpoint) endpoint = cfg.endpoint;
      if (!token && cfg.token) token = cfg.token;
      if (cfg.sessionId) sessionId = cfg.sessionId;
    }
  } catch (e) {}
  return { endpoint, token, sessionId };
}

// 直接触发当前 WorkBuddy 会话执行任务（点击即触发，无定时器）
function triggerRun(text, cb) {
  const gw = getGateway();
  if (!gw.endpoint || !gw.token) {
    cb({ ok: false, reason: 'gateway-not-ready' });
    return;
  }
  const msgId = 'catpet-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  const body = JSON.stringify({
    id: msgId,
    type: 'user',
    payload: { text: String(text) },
    source: {
      platform: 'generic',
      sender: { id: 'cat-pet', name: '猫耳桌宠' },
      conversation: { id: msgId, type: 'direct' }
    }
  });
  let url;
  try { url = new URL(gw.endpoint.replace(/\/$/, '') + '/api/v1/runs'); }
  catch (e) { cb({ ok: false, reason: 'bad-endpoint' }); return; }
  const req = http.request({
    hostname: url.hostname,
    port: url.port || 80,
    path: url.pathname,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + gw.token,
      'Content-Length': Buffer.byteLength(body)
    }
  }, (res) => {
    let data = '';
    res.on('data', (c) => { data += c; });
    res.on('end', () => {
      let parsed = null;
      try { parsed = JSON.parse(data); } catch (e) {}
      cb({ ok: res.statusCode === 202, status: res.statusCode, data: parsed });
    });
  });
  req.setTimeout(6000, () => { req.destroy(); cb({ ok: false, reason: 'timeout' }); });
  req.on('error', (e) => { cb({ ok: false, reason: String(e && e.message || e) }); });
  req.write(body);
  req.end();
}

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

  // 点击即触发：直接让当前 WorkBuddy 会话执行任务；网关不可达时降级写入本地队列
  ipcMain.on('wb-trigger', (event, text, meta) => {
    const clean = String(text == null ? '' : text).trim().slice(0, 4000);
    if (!clean) {
      if (event && event.reply) event.reply('wb-trigger-result', { ok: false, reason: 'empty' });
      return;
    }
    const info = meta && typeof meta === 'object' ? meta : {};
    // 组装发给当前会话的消息：带上下文指令，让 WorkBuddy 明确要新建任务并用指定模型执行
    let message = clean;
    if (info.taskId) {
      message = '【猫耳桌宠·现在去做】请用 ' + (info.model || 'Hy4 flash') + ' 模型执行以下任务，并把执行结果写回本地任务清单。\n'
        + '任务ID：' + info.taskId + '\n'
        + '任务内容：' + clean + '\n\n'
        + '完成后请编辑当前工作目录下的 daily-tasks.json：找到 id 为「' + info.taskId
        + '」的项，设置 result 为结果文本、resultAt 为当前 ISO 时间、status 为 "done"、done 为 true、doneAt 为当前 ISO 时间，'
        + '其余字段和任务保持不变。桌宠会自动检测到结果。请只回复一句简短确认即可。';
    }
    triggerRun(message, (res) => {
      if (res.ok) {
        if (event && event.reply) event.reply('wb-trigger-result', { ok: true, mode: 'direct', data: res.data });
        return;
      }
      // 降级：写入本地队列，等 WorkBuddy 会话在线时处理
      const item = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        createdAt: new Date().toISOString(),
        text: clean,
        status: 'pending',
        source: info.source || 'cat-pet',
        action: info.action || 'run-now',
        model: info.model,
        taskId: info.taskId
      };
      try {
        fs.appendFileSync(TASK_QUEUE_PATH, JSON.stringify(item) + '\n', 'utf8');
        if (event && event.reply) event.reply('wb-trigger-result', { ok: true, mode: 'queued', reason: res.reason });
      } catch (e) {
        if (event && event.reply) event.reply('wb-trigger-result', { ok: false, reason: String(e && e.message || e) });
      }
    });
  });

  // 诊断：查询网关是否就绪（供连接状态提示）
  ipcMain.handle('wb-gateway-status', () => {
    const gw = getGateway();
    return { ready: !!(gw.endpoint && gw.token), endpoint: gw.endpoint || null };
  });

  // 桌宠对话：把用户输入追加到本地任务队列，由 WorkBuddy 自动化稍后处理
  ipcMain.on('chat-enqueue', (event, text, meta) => {
    const clean = String(text == null ? '' : text).trim().slice(0, 2000);
    if (!clean) {
      if (event && event.reply) event.reply('chat-enqueue-result', { ok: false, reason: 'empty' });
      return;
    }
    const item = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      createdAt: new Date().toISOString(),
      text: clean,
      status: 'pending'
    };
    // 来源标记：每日任务"现在去做"时带 source/taskId/action/model，便于自动化识别执行请求
    if (meta && typeof meta === 'object') {
      if (meta.source) item.source = String(meta.source).slice(0, 40);
      if (meta.taskId) item.taskId = String(meta.taskId).slice(0, 80);
      if (meta.action) item.action = String(meta.action).slice(0, 40);
      if (meta.model) item.model = String(meta.model).slice(0, 60);
    }
    try {
      fs.appendFileSync(TASK_QUEUE_PATH, JSON.stringify(item) + '\n', 'utf8');
      if (event && event.reply) event.reply('chat-enqueue-result', { ok: true, item });
    } catch (e) {
      if (event && event.reply) event.reply('chat-enqueue-result', { ok: false, reason: String(e && e.message || e) });
    }
  });

  // 每日任务：读取（invoke）
  ipcMain.handle('daily-tasks-load', () => {
    try {
      if (!fs.existsSync(DAILY_TASKS_PATH)) return [];
      const data = JSON.parse(fs.readFileSync(DAILY_TASKS_PATH, 'utf8'));
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  });

  // 每日任务：整体覆盖写入（invoke）
  ipcMain.handle('daily-tasks-save', (event, tasks) => {
    try {
      const clean = Array.isArray(tasks) ? tasks.slice(0, 500) : [];
      fs.writeFileSync(DAILY_TASKS_PATH, JSON.stringify(clean, null, 2), 'utf8');
      return { ok: true };
    } catch (e) {
      return { ok: false, reason: String(e && e.message || e) };
    }
  });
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
