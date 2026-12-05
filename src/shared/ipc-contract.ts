export const IPC_CHANNELS = {
  openFile: "file:open",
  openFromPath: "file:open-from-path",
  requestOpenFile: "file:open-request",
  rendererReady: "renderer:ready",
} as const;

export type FileResult<T> =
  { ok: true; value: T } | { ok: false; message: string };

export interface NetizenVideoApi {
  openFile: () => Promise<FileResult<string | null>>;
  openFileFromPath: (filePath: string) => Promise<FileResult<string>>;
  onFileOpenRequested: (callback: (filePath: string) => void) => () => void;
  notifyRendererReady: () => void;
}
