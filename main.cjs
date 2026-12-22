const { app, BrowserWindow, shell, dialog } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1366, height: 850, minWidth: 900, minHeight: 600,
    backgroundColor: '#0a1226', autoHideMenuBar: true, title: 'NACH Market',
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true }
  });
  mainWindow.loadFile(path.join(__dirname, 'NACH-Market-PC.html'));
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
}

function setupAutoUpdates() {
  if (!app.isPackaged) return;

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  autoUpdater.on('checking-for-update', () => {
    console.log('Checking for NACH Market updates...');
  });

  autoUpdater.on('update-available', (info) => {
    console.log('NACH Market update available:', info.version);
  });

  autoUpdater.on('update-not-available', () => {
    console.log('NACH Market is up to date.');
  });

  autoUpdater.on('error', (error) => {
    console.error('NACH Market updater error:', error);
  });

  autoUpdater.on('update-downloaded', async (info) => {
    const choice = await dialog.showMessageBox(mainWindow, {
      type: 'info',
      buttons: ['إعادة التشغيل والتحديث', 'لاحقاً'],
      defaultId: 0,
      cancelId: 1,
      title: 'تحديث NACH Market جاهز',
      message: 'تم تنزيل تحديث جديد للعبة.',
      detail: `الإصدار الجديد: ${info.version}\nيمكنك تثبيته الآن أو إغلاق اللعبة لاحقاً ليتم تثبيته تلقائياً.`
    });
    if (choice.response === 0) autoUpdater.quitAndInstall();
  });

  setTimeout(() => {
    autoUpdater.checkForUpdates().catch((error) => {
      console.error('Unable to check for updates:', error);
    });
  }, 8000);
}

app.whenReady().then(() => {
  createWindow();
  setupAutoUpdates();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
