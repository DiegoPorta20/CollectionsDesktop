// Electron entry: serves the bundled Angular app from app://cobranza and opens it in a window.
import { app, BrowserWindow, net, protocol, shell } from 'electron';
import { existsSync, statSync } from 'node:fs';
import { join, normalize, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const SCHEME = 'app';
const HOST = 'cobranza';
const ORIGIN = `${SCHEME}://${HOST}`;
const WEB_ROOT = join(import.meta.dirname, 'web');

// A standard, secure scheme behaves like https: localStorage (session), fetch and CORS work.
protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } },
]);

/** Maps app://cobranza/<path> to a file in web/. Unknown paths get index.html (Angular routes like /cuentas). */
function resolveFile(url) {
  const { pathname } = new URL(url);
  const file = normalize(join(WEB_ROOT, decodeURIComponent(pathname)));
  const insideRoot = file === WEB_ROOT || file.startsWith(WEB_ROOT + sep);
  if (insideRoot && existsSync(file) && statSync(file).isFile()) return file;
  return join(WEB_ROOT, 'index.html');
}

/** Links that leave the app (WhatsApp, phone calls, mail) open in the system browser or app. */
function openExternally(url) {
  if (/^(https?:|tel:|mailto:|whatsapp:)/i.test(url)) void shell.openExternal(url);
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 380,
    minHeight: 600,
    title: 'Cobranza',
    backgroundColor: '#F5F7FA',
    autoHideMenuBar: true,
    show: false,
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  win.removeMenu();
  win.once('ready-to-show', () => win.show());

  win.webContents.setWindowOpenHandler(({ url }) => {
    openExternally(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith(ORIGIN)) {
      event.preventDefault();
      openExternally(url);
    }
  });

  void win.loadURL(`${ORIGIN}/`);
  return win;
}

// One instance only: opening it again focuses the existing window.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const [win] = BrowserWindow.getAllWindows();
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  app.whenReady().then(() => {
    protocol.handle(SCHEME, (request) => net.fetch(pathToFileURL(resolveFile(request.url)).toString()));
    createWindow();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
