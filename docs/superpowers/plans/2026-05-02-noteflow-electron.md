# Noteflow 转 Electron 桌面应用

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**目标：** 将现有的Vite+React笔记应用转换为可在Windows直接运行的.exe桌面程序

**架构：** 使用electron-vite作为构建工具，集成Vite开发服务器和Electron原生能力

**技术栈：** Electron + electron-vite + Vite + React + TypeScript

---

## 文件结构

```
noteflow/
├── electron/
│   ├── main.ts              # Electron主进程
│   ├── preload.ts           # 预加载脚本（安全桥接）
│   └── build.ts             # Electron构建配置
├── src/                     # 现有React应用（不修改）
├── package.json             # 更新为electron-vite配置
├── electron.vite.config.ts   # electron-vite配置文件
└── electron-builder.json5    # 打包配置
```

---

## Task 1: 安装 Electron 依赖

**Files:**
- Modify: `package.json`
- Create: `electron.vite.config.ts`
- Create: `electron/main.ts`
- Create: `electron/preload.ts`

- [ ] **Step 1: 安装Electron和electron-vite依赖**

Run: `npm install --save-dev electron electron-vite electron-builder concurrently wait-on`
Expected: 无报错

- [ ] **Step 2: 更新 package.json scripts**

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "dev:electron": "electron-vite dev",
    "build:electron": "electron-vite build",
    "dist": "electron-vite build && electron-builder",
    "lint": "eslint .",
    "preview": "vite preview"
  }
}
```

- [ ] **Step 3: 创建 electron-vite 配置**

```typescript
// electron.vite.config.ts
import { defineConfig } from 'electron-vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  main: {
    build: {
      rollupOptions: {
        input: {
          index: path.resolve(__dirname, 'electron/main.ts')
        }
      }
    }
  },
  preload: {
    build: {
      rollupOptions: {
        input: {
          index: path.resolve(__dirname, 'electron/preload.ts')
        }
      }
    }
  },
  renderer: {
    root: '.',
    build: {
      rollupOptions: {
        input: {
          index: path.resolve(__dirname, 'index.html')
        }
      }
    },
    plugins: [react()]
  }
})
```

- [ ] **Step 4: 创建 Electron 主进程**

```typescript
// electron/main.ts
import { app, BrowserWindow, shell } from 'electron'
import path from 'path'

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  // 打开外部链接用系统浏览器
  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // 加载页面
  if (process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL)
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})
```

- [ ] **Step 5: 创建 Preload 脚本**

```typescript
// electron/preload.ts
import { contextBridge, ipcRenderer } from 'electron'

// 暴露API给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // 示例：获取版本
  getVersion: () => process.env.npm_package_version || '1.0.0',

  // 示例：最小化窗口
  minimizeWindow: () => {
    const { getCurrentWindow } = require('@electron/remote')
    getCurrentWindow().minimize()
  },

  // 示例：关闭应用
  closeApp: () => {
    const { getCurrentWindow } = require('@electron/remote')
    getCurrentWindow().close()
  }
})
```

- [ ] **Step 6: 创建 electron-builder 配置**

```json5
// electron-builder.json5
{
  "$schema": "https://raw.githubusercontent.com/electron-userland/electron-builder/master/packages/app-builder-lib/scheme.json",
  "appId": "com.noteflow.app",
  "productName": "NoteFlow",
  "directories": {
    "buildResources": "build",
    "output": "release"
  },
  "files": [
    "dist/**/*"
  ],
  "win": {
    "target": [
      {
        "target": "nsis",
        "arch": ["x64"]
      },
      {
        "target": "portable",
        "arch": ["x64"]
      }
    ],
    "artifactName": "${productName}-${version}-${arch}.${ext}"
  },
  "nsis": {
    "oneClick": false,
    "allowToChangeInstallationDirectory": true,
    "createDesktopShortcut": true,
    "createStartMenuShortcut": true
  },
  "extraMetadata": {
    "main": "./dist/electron/main/index.js"
  }
}
```

- [ ] **Step 7: 更新 package.json 添加 electron-builder 配置**

```json
{
  "build": {
    "appId": "com.noteflow.app",
    "productName": "NoteFlow",
    "directories": {
      "output": "release"
    },
    "files": [
      "dist/**/*"
    ],
    "win": {
      "target": ["portable"],
      "artifactName": "${productName}-${version}-${arch}.${ext}"
    }
  }
}
```

- [ ] **Step 8: 测试 electron-vite dev 启动**

Run: `npm run dev:electron`
Expected: Electron窗口打开，显示noteflow应用界面

- [ ] **Step 9: 提交**

```bash
git add -A
git commit -m "feat: 添加Electron桌面应用支持"
```

---

## Task 2: 构建 Windows 可执行文件

**Files:**
- Create: `build/icon.ico`（可选）

- [ ] **Step 1: 确保代码已构建**

Run: `npm run build`
Expected: dist目录生成

- [ ] **Step 2: 运行 electron-vite build**

Run: `npm run build:electron`
Expected: dist/electron/目录生成

- [ ] **Step 3: 打包 Windows 应用**

Run: `npm run dist`
Expected: release/目录下生成.exe文件

- [ ] **Step 4: 验证 .exe 文件存在**

Run: `ls -la release/*.exe`
Expected: 显示NoteFlow-*.exe文件

- [ ] **Step 5: 最终提交**

```bash
git add -A
git commit -m "chore: 添加Electron打包配置"
```

---

## Task 3: 验证桌面应用功能

- [ ] **Step 1: 运行 .exe 文件**

双击 `release/NoteFlow-1.0.0-x64.exe`

- [ ] **Step 2: 验证功能**

- [ ] 窗口正常打开
- [ ] 侧边栏显示文件夹和笔记
- [ ] 编辑器可以输入文字
- [ ] 亮色/暗色主题切换
- [ ] AI助手按钮可点击
- [ ] 搜索功能 Ctrl+K 可用

- [ ] **Step 3: 报告结果**

---

## 执行方式

**1. Subagent-Driven（推荐）** - 我调度独立子代理逐任务执行

**2. Inline Execution** - 在当前会话执行任务，带检查点review

哪个方式？

---

## 注意事项

1. **Node版本**：确保Node版本 >= 18，Electron 28+ 需要
2. **构建平台**：Windows打包需要Windows环境（不能用macOS）
3. **首次构建**：electron-builder会下载运行时，可能需要较长时间
4. **portable版**：不需要安装，直接双击运行，但每次运行会解压临时文件