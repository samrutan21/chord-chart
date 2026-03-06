/**
 * Chord Chart Player - Electron Main Process
 * 
 * Handles window creation, security configuration, and application lifecycle.
 * Follows Electron security best practices with context isolation and CSP.
 */

const { app, BrowserWindow, session, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

// Security: Disable navigation to external URLs
function setupSecurity() {
  // Set Content Security Policy
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': [
          "default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; img-src 'self' data:; font-src 'self'"
        ]
      }
    });
  });
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 850,
    minWidth: 900,
    minHeight: 650,
    title: 'Chord Chart Player',
    backgroundColor: '#0d1117',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webviewTag: false,
      allowRunningInsecureContent: false,
    },
    // Clean, frameless look on macOS
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    trafficLightPosition: { x: 15, y: 15 },
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));

  // Security: Prevent navigation away from the app
  mainWindow.webContents.on('will-navigate', (event) => {
    event.preventDefault();
  });

  // Security: Prevent new window creation
  mainWindow.webContents.setWindowOpenHandler(() => {
    return { action: 'deny' };
  });
}

// ── IPC Handlers ──────────────────────────────────────────────────

// Handle MIDI file export: show save dialog and write binary data
ipcMain.handle('export-midi', async (event, { data, filename }) => {
  try {
    const result = await dialog.showSaveDialog({
      title: 'Export MIDI File',
      defaultPath: filename,
      filters: [
        { name: 'MIDI Files', extensions: ['mid', 'midi'] }
      ],
      properties: ['createDirectory']
    });

    if (result.canceled || !result.filePath) {
      return { success: false, canceled: true };
    }

    // Write binary data to file
    const buffer = Buffer.from(data);
    fs.writeFileSync(result.filePath, buffer);

    return { success: true, filePath: result.filePath };
  } catch (err) {
    console.error('MIDI export error:', err);
    return { success: false, error: err.message };
  }
});

// Application lifecycle
app.whenReady().then(() => {
  setupSecurity();
  createWindow();

  app.on('activate', () => {
    // macOS: Re-create window when dock icon is clicked
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed (except on macOS)
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Security: Prevent additional renderer processes
app.on('web-contents-created', (event, contents) => {
  contents.on('will-attach-webview', (event) => {
    event.preventDefault();
  });
});
