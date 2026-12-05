import { contextBridge, ipcRenderer } from "electron";
import type { IpcRendererEvent } from "electron";
import { IPC_CHANNELS } from "../shared/ipc-contract";
import type { FileResult, NetizenVideoApi } from "../shared/ipc-contract";

const subscribe = <T>(
  channel: string,
  callback: (value: T) => void,
): (() => void) => {
  const listener = (_event: IpcRendererEvent, value: T): void =>
    callback(value);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
};

const api: NetizenVideoApi = {
  openFile: () =>
    ipcRenderer.invoke(IPC_CHANNELS.openFile) as Promise<
      FileResult<string | null>
    >,
  openFileFromPath: (filePath) =>
    ipcRenderer.invoke(IPC_CHANNELS.openFromPath, filePath) as Promise<
      FileResult<string>
    >,
  onFileOpenRequested: (callback: (filePath: string) => void) =>
    subscribe<string>(IPC_CHANNELS.requestOpenFile, callback),
  notifyRendererReady: () => ipcRenderer.send(IPC_CHANNELS.rendererReady),
};

contextBridge.exposeInMainWorld("netizenVideo", api);
