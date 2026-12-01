# 猫耳桌宠 V1.01 · 项目说明

- **版本**：V1.01
- **签名**：ZY1988
- **定位**：纯本地、透明置顶、可交互的桌面宠物
- **形态**：Electron 桌面应用（Windows）

---

## 1. 项目概述

「猫耳桌宠」是一只原创猫耳女仆风格的桌面宠物「小Bud」。采用蓝白紫配色，头发上斜别徽章，包含待机、挥手、开心、害羞、睡觉 5 种动作。

V1.01 定位为**纯本地陪伴型桌宠**：不包含账号登录、云端模型、在线对话等能力，不需要联网，不收集或保存用户账号信息。

---

## 2. 核心特性

| 特性 | 说明 |
|---|---|
| 透明置顶窗口 | 无边框、透明背景、始终显示在最上层，固定启动于屏幕右下角 |
| 5 种动作立绘 | 待机 / 挥手 / 开心 / 害羞 / 睡觉，动作带临时保持与自动回位 |
| 丰富交互 | 单击说话、双击转圈、拖拽移动、右键菜单、底部快捷按钮 |
| 对话即时触发 | 右键「对话」输入内容，通过本地网关 `POST /api/v1/runs` 立即交给当前 WorkBuddy 会话执行；无需定时器，离线时降级为本地队列 |
| 每日任务清单 | 右键「每日任务」以对话形式记录「我」或「WorkBuddy」每天要做的事；「我」的任务点「已完成」推进到下一件；WorkBuddy 任务点「现在去做」自动新建任务并用 Hy4 flash 执行，出结果后自动标记完成；按日期本地持久化 |
| 状态与心情 | 维护“当前状态”和“心情值”，不同行为增减心情值并实时展示 |
| 气泡台词 | 多组随机台词库，覆盖点击、摸头、投喂、散步、休息、跳舞等场景 |
| 特效反馈 | 爱心、饼干、星星、睡觉气泡等粒子效果；可开关音效 |
| 桌面模式 | 隐藏面板与背景，仅保留桌宠本体与退出悬浮按钮 |
| 尺寸调节 | 滑块调节立绘大小（160–380） |
| 托盘集成 | 显示/隐藏、置顶开关、回到右下角、退出；单击托盘切换显隐 |
| 开机自启 | 通过启动文件夹快捷方式实现，可一键启用/关闭/查看状态 |
| 单实例锁 | 重复启动只唤出已有窗口，不会开第二只 |
| 隐私安全 | 无账号体系、无云端请求、无登录 cookie 或会话数据 |

---

## 3. 运行方式

### 3.1 直接启动

双击 `start-pet.vbs` 静默启动。脚本会调用 `electron-launcher.js`，清除 `ELECTRON_RUN_AS_NODE` / `NODE_OPTIONS` 后拉起 Electron，避免宿主环境导致 Electron 退化为纯 Node。

命令行方式：

```bash
env -u ELECTRON_RUN_AS_NODE -u NODE_OPTIONS npm start
```

### 3.2 开机自启

在项目目录执行：

```bash
powershell -ExecutionPolicy Bypass -File .\setup-autostart.ps1 -Enable
powershell -ExecutionPolicy Bypass -File .\setup-autostart.ps1 -Disable
powershell -ExecutionPolicy Bypass -File .\setup-autostart.ps1 -Status
```

脚本按自身所在目录解析路径，项目可整目录移动。

---

## 4. 操作指南

| 操作 | 效果 |
|---|---|
| 单击小Bud | 挥手 + 随机说话 |
| 双击小Bud | 转圈圈 |
| 拖拽小Bud | 移动窗口位置 |
| 右键 → 对话 | 打开输入框，内容立即发送给当前 WorkBuddy 会话执行 |
| 右键 → 每日任务 | 打开任务面板，记录我 / WorkBuddy 的当日任务；「我」点「已完成」进入下一件；WorkBuddy 点「现在去做」新建任务并用 Hy4 flash 执行，出结果后自动完成 |
| 右键小Bud | 打开菜单：对话 / 每日任务；**陪我玩**（摸头 / 散步 / 转圈 / 投喂 / 休息 / 挥手）；回到原位 / 收进托盘 / 退出 |
| 底部按钮 | 摸摸头 / 投喂 / 散步 / 休息 / 大小滑块 / 桌面模式 / 音效开关 |
| 托盘左键 | 显示 / 隐藏 |
| 托盘右键 | 显示隐藏 / 始终置顶 / 回到右下角 / 退出 |

---

## 5. 技术架构

```text
main.js           Electron 主进程：窗口、托盘、IPC、单实例锁
preload.js        安全桥接层：向渲染进程暴露 petAPI
desktop-pet.html  渲染层：立绘、动作、状态、交互、特效、样式、对话面板、每日任务面板
wb-gateway.json   WorkBuddy 本地网关连接信息（运行时生成，refresh-gateway.js 刷新）
workbuddy-task-queue.jsonl  本地任务队列（仅网关离线时降级写入）
daily-tasks.json  本地每日任务清单（运行时生成，按日期记录）
refresh-gateway.js  在 WorkBuddy 会话内刷新网关连接信息
electron-launcher.js  启动器：清理环境变量后拉起 Electron
start-pet.vbs     静默启动脚本
setup-autostart.ps1   自启管理脚本
assets/           5 张动作立绘 + 托盘图标
```

- 窗口通过 `BrowserWindow` 创建：`transparent: true`、`frame: false`、`alwaysOnTop: true`、`skipTaskbar: true`。
- 渲染进程通过 `contextBridge` 暴露的 `petAPI` 与主进程通信，不开启 `nodeIntegration`。
- 拖拽使用屏幕绝对坐标 + `sendSync('pet-get-pos-sync')` 计算抓取偏移，避免抖动。
- 单实例锁由 `app.requestSingleInstanceLock()` 实现。
- 对话与「现在去做」统一走 `wb-trigger` IPC：主进程读取本地网关连接（`wb-gateway.json` 或环境变量），`POST /api/v1/runs` **立即**把消息交给当前 WorkBuddy 会话执行，不依赖任何定时器；网关不可达时自动降级写入 `workbuddy-task-queue.jsonl`。
- 网关令牌为会话级，重启 WorkBuddy 后变化；在 WorkBuddy 会话内运行 `node refresh-gateway.js` 即可刷新 `wb-gateway.json`。
- 每日任务通过 `daily-tasks-load` / `daily-tasks-save` 两个 IPC 在本地 `daily-tasks.json` 读写；数据结构为数组，每项含 `id / text / owner(me|workbuddy) / done / date / createdAt / status(idle|running|done) / model / result / resultAt`。面板只渲染 `date` 为当天的任务；「我」的任务点「已完成」标记 `done` 后自动定位到下一条未完成任务。
- WorkBuddy 任务点「现在去做」时通过 `wb-trigger` 直连触发（meta 带 `source=daily-task`、`action=run-now`、`model=hy4-flash`、`taskId`），本地标记 `status=running`；WorkBuddy 用 Hy4 flash 执行并把结果写回 `daily-tasks.json` 的 `result` / `resultAt` / `done` / `status` 字段；桌宠面板打开且存在 running 任务时启动 4 秒轮询，检测到 `result` 即自动标记完成、气泡提示与特效，并展示结果文本（行内 `↳` 摘要 + 悬浮全文）。

---

## 6. V1.01 范围说明

### 已包含

- 本地桌宠全部交互与动作
- 透明置顶窗口与托盘能力
- 对话即时触发：通过本地网关直连当前 WorkBuddy 会话执行，无需定时器
- 每日任务清单：对话式记录「我 / WorkBuddy」任务，逐件完成推进，本地按日期持久化
- 开机自启与静默启动
- 隐私清理：无账号、无云端、无 cookie 留存

### 不包含

- 登录 WorkBuddy
- 选择云端模型
- 与云端模型在线对话

相关代码与文件已删除，`index.html` / `sdk/` / `web/` 等云端资源不再随项目交付。

---

## 7. 验收清单

- [ ] 双击 `start-pet.vbs` 后桌宠出现在右下角，无黑窗口
- [ ] 窗口透明、无边框、始终置顶
- [ ] 单击、双击、拖拽、右键菜单均正常
- [ ] 右键「对话」输入内容后立即发送给当前 WorkBuddy 会话（网关在线时队列文件不增长）
- [ ] WorkBuddy 不在线时自动降级写入 `workbuddy-task-queue.jsonl`
- [ ] 右键「每日任务」可记下「我 / WorkBuddy」任务并写入 `daily-tasks.json`
- [ ] 「我」的任务点「已完成」后当前任务自动切换到下一件，已完成项划线变淡
- [ ] WorkBuddy 任务点「现在去做」后直连触发并标记 `status=running`，`result` 回写后自动变为已完成并显示结果
- [ ] 重启 WorkBuddy 后运行 `node refresh-gateway.js` 可恢复直连
- [ ] 5 种动作立绘切换正确，临时动作结束后回到待机
- [ ] 状态与心情值随行为变化并更新显示
- [ ] 音效开关、尺寸滑块、桌面模式可用
- [ ] 托盘显示/隐藏、置顶开关、回到右下角、退出可用
- [ ] 开机自启启用/关闭/状态查询正常
- [ ] 重复启动只显示已有桌宠
- [ ] 项目中无账号密钥、分享链接、本机绝对路径或个人标识信息

---

## 8. 已知限制与后续规划

### 已知限制

- 当前仅适配 Windows。
- 桌面模式依赖 Electron 窗口置顶，浏览器预览模式下需借助浏览器置顶扩展。
- 心情值仅在当前会话内有效，未做持久化。
- 直连依赖本机 WorkBuddy 会话在线且网关可用；离线时任务降级为本地队列，需恢复在线后重新点击。
- 网关令牌为会话级，重启 WorkBuddy 后需在会话内运行 `node refresh-gateway.js` 刷新连接。
- 每日任务只显示当天的记录，跨天不会自动延续（历史仍保留在 `daily-tasks.json` 中）。

### 后续规划

- 心情值、位置、尺寸等偏好持久化。
- 增加更多动作与节日皮肤。
- 增加轻量本地提醒/计时器能力。
- 适配 macOS / Linux。

---

**签名：ZY1988**
