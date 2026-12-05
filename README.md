# Netizen Video

Netizen Video is a minimal Linux video player built with TypeScript and Electron.

<img width="572" alt="Screenshot From 2026-12-05 03-11-31" src="https://github.com/user-attachments/assets/d969645c-8eb4-4539-8aa1-5b7377a7a58b" />


## Features

- Play local video files.
- Seek through video with a timeline.
- Adjust volume and enter or exit fullscreen.

## Keybinds

| Command                 | Keybind       |
| ----------------------- | ------------- |
| Open                    | `Ctrl+O`      |
| Seek Back 10 Seconds    | `Left Arrow`  |
| Seek Forward 10 Seconds | `Right Arrow` |
| Play Or Pause           | `Space`       |
| Toggle Fullscreen       | `F`           |

## Requirements

- **Arch Linux:** `base-devel`, `git`, `nodejs`, `npm`, `fuse2`.
- **Ubuntu:** `build-essential`, `git`, `nodejs`, `npm`, `libfuse2`.
- **Fedora:** `gcc-c++`, `make`, `git`, `nodejs`, `npm`, `fuse`, `fuse-libs`.

## Building

```sh
npm install && npm run build
```

## Running

```sh
./build/Netizen-Video-0.1.0.AppImage
```
