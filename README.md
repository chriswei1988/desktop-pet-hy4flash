# 猫耳桌宠 · ZY1988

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
- **右键**：菜单（挥手 / 摸头 / 投喂 / 散步 / 休息 / 转圈 / 复位 / 隐藏 / 收进托盘 / 退出）
- **托盘图标**（右下角紫色猫头）：
  - 左键单击：显示 / 隐藏
  - 右键菜单：显示隐藏、始终置顶开关、回到右下角、退出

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
| `assets/pet-*.png` | 5 张透明动作立绘 |
| `assets/tray-icon.png` | 托盘图标 |
| `start-pet.vbs` | 静默启动脚本 |
| `setup-autostart.ps1` | 开机自启管理脚本 |

---

## 五、注意

- 启动与自启脚本均按脚本自身所在目录解析路径，可整目录移动。
- 单实例锁：重复启动只会把已有桌宠显示出来，不会开第二只。
- 退出请右键 → 退出桌宠，或托盘右键 → 退出。
