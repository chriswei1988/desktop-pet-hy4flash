// Electron 桌宠启动器
// 关键点：明确从环境变量中移除 ELECTRON_RUN_AS_NODE 和 NODE_OPTIONS，
// 否则 Electron 会退化成纯 Node 进程，无法创建窗口。
const { spawn } = require('child_process');
const path = require('path');

const appDir = __dirname;
const electronExe = path.join(appDir, 'node_modules', 'electron', 'dist', 'electron.exe');

// 构造干净的环境变量（排除有问题的变量）
const cleanEnv = {};
for (const key of Object.keys(process.env)) {
  if (key === 'ELECTRON_RUN_AS_NODE' || key === 'NODE_OPTIONS') continue;
  cleanEnv[key] = process.env[key];
}

const child = spawn(electronExe, [appDir], {
  env: cleanEnv,
  detached: true,
  stdio: 'ignore',
  windowsHide: true
});

child.unref();
