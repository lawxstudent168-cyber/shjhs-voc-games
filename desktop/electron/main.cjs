const { app, BrowserWindow, net, protocol } = require('electron');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const frontend = path.join(__dirname, '../dist');
protocol.registerSchemesAsPrivileged([{
  scheme: 'exam',
  privileges: { standard: true, secure: true, supportFetchAPI: true }
}]);

app.whenReady().then(() => {
  protocol.handle('exam', request => {
    const url = new URL(request.url);
    if (url.hostname !== 'local') return new Response(null, { status: 404 });
    const file = path.resolve(frontend, '.' + decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname));
    if (!file.startsWith(frontend + path.sep)) return new Response(null, { status: 404 });
    return net.fetch(pathToFileURL(file).href);
  });
  const window = new BrowserWindow({
    width: 1280,
    height: 900,
    webPreferences: { nodeIntegration: false, contextIsolation: true, sandbox: true }
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  window.webContents.on('will-navigate', event => event.preventDefault());
  window.loadURL('exam://local/');
});
app.on('window-all-closed', () => app.quit());
