# 猫耳桌宠 · ZY1988

> 版本：**V1.01** · 签名：**ZY1988**

签名：**ZY1988**

一只透明无边框、始终置顶的桌面宠物「小Bud」，蓝白紫配色，猫耳女仆形象，
徽章斜别在头发上，带 5 种动作（待机 / 挥手 / 开心 / 害羞 / 睡觉）。

---

## 一、运行

双击 `start-pet.vbs` 即可静默启动（不弹黑窗口）。它调用 `electron-launcher.js`，
后者会构造干净的环境变量再拉起 Electron——这一步很关键，因为某些宿主 shell
会注入 `ELECTRON_RUN_AS_NODE=1`，若不清除，Electron 会退化成纯 Node 而无法开窗口。

或命令行（需先清环境）：
```
env -u ELECTRON_RUN_AS_NODE -u NODE_OPTIONS npm start
```

启动后小Bud 会显示在屏幕右下角，始终浮在其他窗口之上。

---

## 二、操作

- **拖动**：按住她拖动即可移动窗口位置（屏幕绝对坐标，无抖动）
- **单击**：挥手打招呼 + 说话
- **双击**：转圈圈
- **对话**：右键 → 对话，输入内容后**立即发送给当前 WorkBuddy 会话执行**（点击即触发，无需定时器；WorkBuddy 不在线时自动降级为本地队列）
- **每日任务**：右键 → 每日任务，像聊天一样记下「我」或「WorkBuddy」要做的事。
  - 「🙋 我」的任务：点「✅ 已完成」划掉并自动进入下一件。
  - 「🤖 WorkBuddy」的任务：点「🚀 现在去做」，自动在 WorkBuddy 里新建任务、用 **Hy4 flash** 模型执行；出结果后写回清单，桌宠自动标记为已完成（显示「执行中 → 已完成」）。
- **右键**：菜单（对话 / 每日任务；**陪我玩** → 摸头 / 散步 / 转圈 / 投喂 / 休息 / 挥手；回到原位 / 收进托盘 / 退出）
- **托盘图标**（右下角紫色猫头）：
  - 左键单击：显示 / 收起
  - 右键菜单：显示 / 收起、始终置顶开关、回到右下角、退出

> 本项目为纯本地桌宠，不含账号登录、云端模型或对话功能，不需要联网。

---

## 三、开机自启

在项目目录打开 PowerShell，执行：

```
powershell -ExecutionPolicy Bypass -File .\setup-autostart.ps1 -Enable
powershell -ExecutionPolicy Bypass -File .\setup-autostart.ps1 -Disable
powershell -ExecutionPolicy Bypass -File .\setup-autostart.ps1 -Status
```

原理：在「启动」文件夹放一个指向 `start-pet.vbs` 的快捷方式，系统登录后自动静默启动。
可在 `shell:startup`（Win+R 输入）里手动查看/删除。

---

## 四、文件说明

| 文件 | 作用 |
|---|---|
| `main.js` | Electron 主进程：透明置顶窗口、托盘菜单、进程通信 |
| `preload.js` | 渲染进程桥接，暴露 `petAPI` |
| `electron-launcher.js` | 启动器：构造干净环境后拉起 Electron |
| `desktop-pet.html` | 桌宠页面本体（含动作图集与交互逻辑） |
| `wb-gateway.json` | WorkBuddy 本地网关连接信息（运行时生成；重启 WorkBuddy 后由 `refresh-gateway.js` 刷新） |
| `workbuddy-task-queue.jsonl` | WorkBuddy 任务队列（仅当网关不在线时降级写入，运行时生成） |
| `daily-tasks.json` | 每日任务清单（运行时生成，按日期记录，含完成状态与执行结果） |
| `refresh-gateway.js` | 刷新网关连接：在 WorkBuddy 会话内运行 `node refresh-gateway.js` |
| `assets/pet-*.png` | 5 张透明动作立绘 |
| `assets/tray-icon.png` | 托盘图标 |
| `start-pet.vbs` | 静默启动脚本 |
| `setup-autostart.ps1` | 开机自启管理脚本 |

---

## 五、注意

- 启动与自启脚本均按脚本自身所在目录解析路径，可整目录移动。
- 单实例锁：重复启动只会把已有桌宠显示出来，不会开第二只。
- **点击即触发**：对话发送、每日任务的「现在去做」都会通过本地网关 `POST /api/v1/runs` **立即**交给当前 WorkBuddy 会话执行，不依赖任何定时触发器，出结果通常是秒级到分钟级。
- **无需触发器**：已移除原先的 6 个错峰执行器与每小时队列自动化；桌宠与 WorkBuddy 之间不再通过定时器轮询。
- WorkBuddy 不在线时会自动降级：把请求写入本地 `workbuddy-task-queue.jsonl`，提示「已排队」；恢复在线后重新点击即可直连执行。
- **连接刷新**：网关令牌是会话级的，重启 WorkBuddy 后会变化。若桌宠提示「已排队」而 WorkBuddy 明明在线，在 WorkBuddy 会话里运行 `node refresh-gateway.js` 刷新连接即可。
- 每日任务按日期分开记录（字段 `date`），只显示当天任务；任务与完成状态保存在本地 `daily-tasks.json`，不联网、不上传。
- WorkBuddy 每日任务记下后处于「待执行」；点「现在去做」（或行内「去做」）时直连触发（`source=daily-task`、`action=run-now`、`model=hy4-flash`、`taskId`），本地标记 `status=running`；WorkBuddy 用 Hy4 flash 执行并把 `result` 写回 `daily-tasks.json`，桌宠轮询检测到后自动标记完成。
- 退出请右键 → 退出桌宠，或托盘右键 → 退出。
