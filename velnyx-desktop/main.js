const { app, BrowserWindow, Tray, Menu, session, dialog } = require("electron");
const path = require("path");
const { autoUpdater } = require("electron-updater");

let mainWindow = null;
let tray = null;
let isQuitting = false;

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 460,
    height: 740,
    title: "Velnyx AI",
    backgroundColor: "#0b0d14",
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  session.defaultSession.setPermissionRequestHandler((webContents, permission, callback) => {
    if (permission === "media") {
      callback(true);
    } else {
      callback(false);
    }
  });

  mainWindow.loadFile("velnyx.html");

  mainWindow.on("close", (event) => {
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.webContents.on("render-process-gone", () => {
    dialog.showErrorBox("Velnyx Recovery", "Velnyx encountered an issue and will restart safely.");
    mainWindow.reload();
  });
}

function createTray() {
  const iconPath = path.join(__dirname, "icon.png");
  tray = new Tray(iconPath);
  const contextMenu = Menu.buildFromTemplate([
    { label: "Open Velnyx", click: () => mainWindow.show() },
    { label: "Check for Updates", click: () => autoUpdater.checkForUpdatesAndNotify() },
    { type: "separator" },
    {
      label: "Quit Velnyx",
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);
  tray.setToolTip("Velnyx AI Assistant");
  tray.setContextMenu(contextMenu);
  tray.on("click", () => mainWindow.show());
}

app.whenReady().then(() => {
  createWindow();
  try {
    createTray();
  } catch (e) {
    console.log("Tray icon skipped until icon.png is added.");
  }
  autoUpdater.checkForUpdatesAndNotify();
});
