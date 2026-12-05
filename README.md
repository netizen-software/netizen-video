# Netizen Video

## Short summary

Netizen Video is a minimal Linux video player built with TypeScript and Electron.

## Features

- Play local video files.
- Seek through video with a timeline.
- Adjust volume and enter or exit fullscreen.
- `Ctrl+O`: Open a video.
- `Left Arrow`: Go back 10 seconds.
- `Right Arrow`: Go forward 10 seconds.
- `Space`: Toggle play/pause.
- `F`: Toggle fullscreen.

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
