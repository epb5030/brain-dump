const { app, BrowserWindow, globalShortcut } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 800,
        height: 850,
        frame: false, // Borderless window
        transparent: true,
        alwaysOnTop: true, // Float above other windows
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true
        },
        // Prevent the app from showing in taskbar when hidden
        skipTaskbar: false
    });

    // Load the locally running backend/frontend
    mainWindow.loadURL('http://127.0.0.1:3001');

    mainWindow.on('closed', () => {
        mainWindow = null;
    });

    // Optional: hide to tray when blurred to feel like a widget
    // mainWindow.on('blur', () => {
    //   mainWindow.hide();
    // });
}

app.whenReady().then(() => {
    createWindow();

    // Register Global Hotkey to Toggle Visibility
    const toggleShortcut = 'CommandOrControl+Shift+I';

    globalShortcut.register(toggleShortcut, () => {
        if (!mainWindow) {
            createWindow();
        } else {
            if (mainWindow.isVisible()) {
                mainWindow.hide();
            } else {
                mainWindow.show();
                mainWindow.focus();
            }
        }
    });

    console.log(`Global hotkey registered: ${toggleShortcut}`);

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('will-quit', () => {
    globalShortcut.unregisterAll();
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
