import { BrowserWindow, dialog, ipcMain } from "electron";
import type { OpenDialogOptions } from "electron";
import { pathToFileURL } from "node:url";
import { IPC_CHANNELS } from "../../shared/ipc-contract";
import type { FileResult } from "../../shared/ipc-contract";

export { findFileArgument } from "../file-service";

const fileResult = <T>(operation: () => Promise<T>): Promise<FileResult<T>> =>
  operation()
    .then((value): FileResult<T> => ({ ok: true, value }))
    .catch((error: unknown): FileResult<T> => ({
      ok: false,
      message:
        error instanceof Error ? error.message : "The file operation failed.",
    }));

export const registerFileIpc = (): void => {
  ipcMain.handle(
    IPC_CHANNELS.openFile,
    async (): Promise<FileResult<string | null>> => {
      const window = BrowserWindow.getFocusedWindow();
      const options: OpenDialogOptions = {
        title: "Open Video",
        properties: ["openFile"],
        filters: [
          {
            name: "Video",
            extensions: ["mp4", "webm", "mkv", "mov", "avi", "m4v", "ogv"],
          },
        ],
      };
      const result =
        window === null
          ? await dialog.showOpenDialog(options)
          : await dialog.showOpenDialog(window, options);

      if (result.canceled || result.filePaths.length === 0) {
        return { ok: true, value: null };
      }

      return fileResult(async () =>
        pathToFileURL(result.filePaths[0]).toString(),
      );
    },
  );

  ipcMain.handle(
    IPC_CHANNELS.openFromPath,
    (_event, filePath: string): Promise<FileResult<string>> =>
      fileResult(async () => pathToFileURL(filePath).toString()),
  );
};
