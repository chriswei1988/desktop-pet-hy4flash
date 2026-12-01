/**
 * 刷新桌宠 <-> WorkBuddy 的本地网关连接信息。
 *
 * 用法：在 WorkBuddy 会话中运行  node refresh-gateway.js
 * 它会把当前会话的网关地址与令牌写入 wb-gateway.json，
 * 桌宠读取该文件后即可「点击即触发」当前 WorkBuddy 执行任务。
 *
 * 注意：gateway 令牌是会话级的，重启 WorkBuddy 后会变化。
 * 若桌宠提示「WorkBuddy 暂离线 / 已排队」，重新运行本脚本即可恢复直连。
 */
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, 'wb-gateway.json');

// 优先使用当前进程环境里的网关配置（在 WorkBuddy 会话内运行时可用）
// 兼容三种来源：显式 HOST/PORT、服务代理地址、以及旧端口兜底。
let endpoint = '';
if (process.env.CODEBUDDY_GATEWAY_HOST && process.env.CODEBUDDY_GATEWAY_PORT) {
  endpoint = 'http://' + process.env.CODEBUDDY_GATEWAY_HOST + ':' + process.env.CODEBUDDY_GATEWAY_PORT;
} else if (process.env.CODEBUDDY_SERVICE_PROXY_URL) {
  // WorkBuddy 会话通常已在 SERVICE_PROXY_URL 暴露当前网关 host:port
  const raw = String(process.env.CODEBUDDY_SERVICE_PROXY_URL).trim().replace(/\/$/, '');
  endpoint = /^https?:\/\//i.test(raw) ? raw : 'http://' + raw;
}
const cfg = {
  endpoint: endpoint || 'http://127.0.0.1:3937',
  token: process.env.CODEBUDDY_GATEWAY_PASSWORD || '',
  sessionId: process.env.CODEBUDDY_SESSION_ID || '',
  updatedAt: new Date().toISOString()
};

fs.writeFileSync(OUT, JSON.stringify(cfg, null, 2), 'utf8');

if (!cfg.token) {
  console.error('未检测到 CODEBUDDY_GATEWAY_PASSWORD，请在 WorkBuddy 会话内运行本脚本。');
  process.exitCode = 1;
} else {
  console.log('已刷新网关连接：' + cfg.endpoint + '（token 长度 ' + cfg.token.length + '）');
}
