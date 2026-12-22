const { app, BrowserWindow, shell, dialog } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

let mainWindow;
let updatePromptOpen = false;
let updateDownloadStarted = false;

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

  // Ask the player before downloading. Installation happens only after confirmation.
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = false;
  autoUpdater.allowPrerelease = false;

  autoUpdater.on('checking-for-update', () => {
    console.log('Checking for NACH Market updates...');
  });

  autoUpdater.on('update-available', async (info) => {
    if (updatePromptOpen || updateDownloadStarted) return;
    updatePromptOpen = true;
    try {
      const choice = await dialog.showMessageBox(mainWindow, {
        type: 'info',
        buttons: ['تنزيل التحديث الآن', 'لاحقاً'],
        defaultId: 0,
        cancelId: 1,
        title: 'يتوفر تحديث جديد لـ NACH Market',
        message: 'هناك إصدار جديد من اللعبة!',
        detail: `الإصدار الحالي: ${app.getVersion()}\nالإصدار الجديد: ${info.version}\nهل تريد تنزيله الآن؟`
      });
      if (choice.response === 0) {
        updateDownloadStarted = true;
        autoUpdater.downloadUpdate().catch((error) => {
          updateDownloadStarted = false;
          dialog.showMessageBox(mainWindow, {
            type: 'error', buttons: ['حسناً'], title: 'تعذر تنزيل التحديث',
            message: 'لم نتمكن من تنزيل التحديث. تحقق من اتصال الإنترنت وحاول لاحقاً.',
            detail: String(error)
          });
        });
      }
    } finally {
      updatePromptOpen = false;
    }
  });

  autoUpdater.on('download-progress', (progress) => {
    console.log(`NACH Market update download: ${Math.round(progress.percent)}%`);
  });

  autoUpdater.on('update-downloaded', async (info) => {
    const choice = await dialog.showMessageBox(mainWindow, {
      type: 'info',
      buttons: ['إعادة التشغيل والتحديث', 'لاحقاً'],
      defaultId: 0,
      cancelId: 1,
      title: 'تحديث NACH Market جاهز',
      message: 'اكتمل تنزيل التحديث.',
      detail: `الإصدار ${info.version} جاهز للتثبيت. احفظ تقدمك ثم أعد التشغيل لتثبيته.`
    });
    if (choice.response === 0) autoUpdater.quitAndInstall();
  });

  autoUpdater.on('update-not-available', () => {
    console.log('NACH Market is up to date.');
  });

  autoUpdater.on('error', (error) => {
    updateDownloadStarted = false;
    console.error('NACH Market updater error:', error);
  });

  // Give the game window time to open before checking GitHub Releases.
  setTimeout(() => {
    autoUpdater.checkForUpdates().catch((error) => {
      console.error('Unable to check for updates:', error);
    });
  }, 5000);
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
