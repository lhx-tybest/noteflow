import { createRequire } from "node:module";
import path from "path";
// -- CommonJS Shims --
import __cjs_mod__ from "node:module";
import.meta.filename;
const __dirname = import.meta.dirname;
__cjs_mod__.createRequire(import.meta.url);
//#region \0rolldown/runtime.js
var __commonJSMin = (cb, mod) => () => (mod || (cb((mod = { exports: {} }).exports, mod), cb = null), mod.exports);
var __require = /* @__PURE__ */ createRequire(import.meta.url);
//#endregion
//#region electron/main.ts
var import_electron = (/* @__PURE__ */ __commonJSMin(((exports, module) => {
	var fs = __require("fs");
	var path$1 = __require("path");
	var pathFile = path$1.join(__dirname, "path.txt");
	function getElectronPath() {
		let executablePath;
		if (fs.existsSync(pathFile)) executablePath = fs.readFileSync(pathFile, "utf-8");
		if (process.env.ELECTRON_OVERRIDE_DIST_PATH) return path$1.join(process.env.ELECTRON_OVERRIDE_DIST_PATH, executablePath || "electron");
		if (executablePath) return path$1.join(__dirname, "dist", executablePath);
		else throw new Error("Electron failed to install correctly, please delete node_modules/electron and try installing again");
	}
	module.exports = getElectronPath();
})))();
function createWindow() {
	const mainWindow = new import_electron.BrowserWindow({
		width: 1200,
		height: 800,
		minWidth: 800,
		minHeight: 600,
		show: false,
		webPreferences: {
			preload: path.join(__dirname, "../preload/index.js"),
			nodeIntegration: false,
			contextIsolation: true,
			sandbox: false
		}
	});
	mainWindow.on("ready-to-show", () => {
		mainWindow.show();
	});
	mainWindow.webContents.setWindowOpenHandler((details) => {
		import_electron.shell.openExternal(details.url);
		return { action: "deny" };
	});
	if (process.env.ELECTRON_RENDERER_URL) mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
	else mainWindow.loadFile(path.join(__dirname, "../renderer/index.html"));
}
import_electron.app.whenReady().then(createWindow);
import_electron.app.on("window-all-closed", () => {
	if (process.platform !== "darwin") import_electron.app.quit();
});
import_electron.app.on("activate", () => {
	if (import_electron.BrowserWindow.getAllWindows().length === 0) createWindow();
});
//#endregion
export {};
