const { app, BrowserWindow } = require('electron');
const path = require('path');

app.whenReady().then(() => {
    const win = new BrowserWindow({
        width: 1600,
        height: 1000,
        title: 'Shitsy',
        icon: path.join(__dirname, 'mods', 'assets', 'shitsy.png'),
        autoHideMenuBar: true,
        webPreferences: {
            contextIsolation: true,
            preload: path.join(__dirname, "mods", "desktop", "preload.cjs"),
            nodeIntegration: false
        }
    });

    require("./mods/desktop/projects.cjs").install(win);
    require("./mods/desktop/package.cjs").install(win);
    win.maximize();
    win.loadFile(path.join(__dirname, 'editor', 'index.html'));
});

app.on('window-all-closed', () => {
    app.quit();
});
