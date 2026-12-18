const { app, BrowserWindow, Tray, Menu, globalShortcut, ipcMain, nativeImage, shell } = require("electron");
const path = require("path");
const fs = require("fs");

const SHORTCUT = "Control+Alt+Space";
let mainWin = null, quickWin = null, miniWin = null, tray = null;
let quitting = false;

if (!app.requestSingleInstanceLock()) app.quit();
app.on("second-instance", () => showMain());

const webPreferences = {
  preload: path.join(__dirname, "preload.js"),
  contextIsolation: true,
  nodeIntegration: false,
  sandbox: true
};

function openLinksExternally(win) {
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });
}

function createMain(show) {
  mainWin = new BrowserWindow({
    width: 640, height: 900, minWidth: 420, show,
    backgroundColor: "#fbfaf7", title: "Paper To-Do", webPreferences
  });
  mainWin.loadFile(path.join(__dirname, "index.html"));
  openLinksExternally(mainWin);
  // closing the window just hides it, so the menu bar icon and hotkey keep working
  mainWin.on("close", (e) => {
    if (!quitting) { e.preventDefault(); mainWin.hide(); }
  });
}

function showMain() {
  if (!mainWin) createMain(true);
  mainWin.show();
  mainWin.focus();
}

function createQuick() {
  quickWin = new BrowserWindow({
    width: 560, height: 176, show: false, frame: false, resizable: false,
    alwaysOnTop: true, skipTaskbar: true, fullscreenable: false,
    backgroundColor: "#fbfaf7", webPreferences
  });
  quickWin.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  quickWin.loadFile(path.join(__dirname, "quick.html"));
  quickWin.on("blur", () => { if (quickWin.isVisible()) quickWin.hide(); });
}

function toggleQuick() {
  if (!quickWin) return;
  if (quickWin.isVisible()) { quickWin.hide(); return; }
  quickWin.center();
  quickWin.show();
  quickWin.focus();
}

function toggleMini() {
  if (miniWin && !miniWin.isDestroyed()) { miniWin.close(); return; }
  miniWin = new BrowserWindow({
    width: 340, height: 540, minWidth: 280, minHeight: 360,
    backgroundColor: "#fbfaf7", title: "Paper To-Do", webPreferences
  });
  miniWin.setAlwaysOnTop(true, "floating");
  miniWin.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  miniWin.loadFile(path.join(__dirname, "index.html"), { hash: "mini" });
  openLinksExternally(miniWin);
  miniWin.on("closed", () => { miniWin = null; });
}

function buildMenu() {
  const openAtLogin = app.getLoginItemSettings().openAtLogin;
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: "Add a task", accelerator: SHORTCUT, click: toggleQuick },
    { label: "Open notepad", click: showMain },
    { label: "Mini widget", click: toggleMini },
    { type: "separator" },
    {
      label: "Open at login", type: "checkbox", checked: openAtLogin,
      click: (item) => { app.setLoginItemSettings({ openAtLogin: item.checked }); }
    },
    { type: "separator" },
    { label: "Quit Paper To-Do", click: () => { quitting = true; app.quit(); } }
  ]));
}

function createTray() {
  const icon = nativeImage.createFromPath(path.join(__dirname, "trayTemplate.png"));
  icon.setTemplateImage(true);
  tray = new Tray(icon);
  tray.setToolTip("Paper To-Do");
  buildMenu();
}

ipcMain.on("count", (_e, n) => {
  if (tray) tray.setTitle(n > 0 ? " " + n : "");
});
ipcMain.on("hide-quick", () => { if (quickWin) quickWin.hide(); });

app.whenReady().then(() => {
  // turn on "open at login" the very first time the app runs
  try {
    const marker = path.join(app.getPath("userData"), "first-run-done");
    if (!fs.existsSync(marker)) {
      app.setLoginItemSettings({ openAtLogin: true });
      fs.writeFileSync(marker, "1");
    }
  } catch (e) {}

  let openedAtLogin = false;
  try { openedAtLogin = app.getLoginItemSettings().wasOpenedAtLogin; } catch (e) {}

  createMain(!openedAtLogin);   // start quietly in the background when the Mac boots
  createQuick();
  createTray();

  const ok = globalShortcut.register(SHORTCUT, toggleQuick);
  if (!ok && tray) tray.setToolTip("Paper To-Do (shortcut unavailable)");

  app.on("activate", showMain);
});

app.on("before-quit", () => { quitting = true; });
app.on("will-quit", () => globalShortcut.unregisterAll());
app.on("window-all-closed", () => {});  // keep running in the menu bar
