import { app, BrowserWindow, ipcMain, Menu } from "electron";
import { registerFileIpc, findFileArgument } from "./ipc/file";
import { createMainWindow } from "./window";
import { IPC_CHANNELS } from "../shared/ipc-contract";

const gotSingleInstanceLock = app.requestSingleInstanceLock();
let rendererReady = false;
let pendingFileUrl: string | undefined;

if (!gotSingleInstanceLock) {
  app.quit();
}

const openFileInWindow = (fileUrl: string): void => {
  const window = BrowserWindow.getAllWindows()[0];
  if (window === undefined || !rendererReady) {
    pendingFileUrl = fileUrl;
    return;
  }

  window.webContents.send(IPC_CHANNELS.requestOpenFile, fileUrl);
  window.focus();
};

app.on("second-instance", (_event, commandLine) => {
  void findFileArgument(commandLine).then(async (filePath) => {
    if (filePath !== undefined) {
      const { pathToFileURL } = await import("node:url");
      openFileInWindow(pathToFileURL(filePath).toString());
    }
  });
});

app.whenReady().then(async () => {
  registerFileIpc();
  ipcMain.on(IPC_CHANNELS.rendererReady, (event) => {
    rendererReady = true;
    if (pendingFileUrl !== undefined) {
      event.sender.send(IPC_CHANNELS.requestOpenFile, pendingFileUrl);
      pendingFileUrl = undefined;
    }
  });

  Menu.setApplicationMenu(null);
  createMainWindow();

  const filePath = await findFileArgument(process.argv);
  if (filePath !== undefined) {
    const { pathToFileURL } = await import("node:url");
    openFileInWindow(pathToFileURL(filePath).toString());
  }

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on("window-all-closed", () => {
  app.quit();
});
