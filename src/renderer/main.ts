import { createIcons, icons } from "lucide";
import "./styles/theme-dark.css";
import type { NetizenVideoApi } from "../shared/ipc-contract";

declare global {
  interface Window {
    netizenVideo: NetizenVideoApi;
  }
}

const video = document.querySelector<HTMLVideoElement>("#video");
const openButton = document.querySelector<HTMLButtonElement>("#open-button");
const playButton = document.querySelector<HTMLButtonElement>("#play-button");
const timeline = document.querySelector<HTMLInputElement>("#timeline");
const timeLabel = document.querySelector<HTMLTimeElement>("#time-label");
const volume = document.querySelector<HTMLInputElement>("#volume");
const fullscreenButton =
  document.querySelector<HTMLButtonElement>("#fullscreen-button");
const videoName = document.querySelector<HTMLSpanElement>("#video-name");
const emptyState = document.querySelector<HTMLElement>("#empty-state");

if (
  video === null ||
  openButton === null ||
  playButton === null ||
  timeline === null ||
  timeLabel === null ||
  volume === null ||
  fullscreenButton === null ||
  videoName === null ||
  emptyState === null
) {
  throw new Error("The video player interface could not be initialized.");
}

const formatTime = (seconds: number): string => {
  if (!Number.isFinite(seconds)) {
    return "00:00";
  }

  const wholeSeconds = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(wholeSeconds / 3600);
  const minutes = Math.floor((wholeSeconds % 3600) / 60);
  const remaining = wholeSeconds % 60;

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
  }

  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
};

const setPlayIcon = (icon: "play" | "pause"): void => {
  playButton.innerHTML = `<i data-lucide="${icon}" aria-hidden="true"></i>`;
  playButton.setAttribute("aria-label", icon === "play" ? "Play" : "Pause");
  playButton.title = icon === "play" ? "Play" : "Pause";
  createIcons({ icons });
};

const updateTimeline = (): void => {
  const duration = video.duration;
  const currentTime = video.currentTime;
  timeline.value = duration > 0 ? String((currentTime / duration) * 100) : "0";
  timeLabel.textContent = `${formatTime(currentTime)} / ${formatTime(duration)}`;
};

const loadVideo = (fileUrl: string): void => {
  video.src = fileUrl;
  video.load();
  emptyState.hidden = true;
  playButton.disabled = false;
  timeline.disabled = false;

  const fileName = decodeURIComponent(
    fileUrl.split("/").at(-1)?.split("?")[0] ?? "Video",
  );
  videoName.textContent = fileName;
  document.title = `${fileName} - Netizen Video`;
};

const openVideo = async (): Promise<void> => {
  const result = await window.netizenVideo.openFile();
  if (!result.ok) {
    videoName.textContent = result.message;
    return;
  }
  if (result.value !== null) {
    loadVideo(result.value);
  }
};

openButton.addEventListener("click", () => void openVideo());

playButton.addEventListener("click", () => {
  if (video.paused) {
    void video.play();
  } else {
    video.pause();
  }
});

timeline.addEventListener("input", () => {
  if (Number.isFinite(video.duration)) {
    video.currentTime = (Number(timeline.value) / 100) * video.duration;
  }
  updateTimeline();
});

volume.addEventListener("input", () => {
  video.volume = Number(volume.value) / 100;
});

let fullscreenInactiveTimer: number | undefined;

const showFullscreenUi = (): void => {
  document.body.classList.remove("fullscreen-ui-hidden");
  if (fullscreenInactiveTimer !== undefined) {
    window.clearTimeout(fullscreenInactiveTimer);
  }

  if (document.fullscreenElement !== null) {
    fullscreenInactiveTimer = window.setTimeout(() => {
      document.body.classList.add("fullscreen-ui-hidden");
    }, 3000);
  }
};

const setFullscreenIcon = (): void => {
  const isFullscreen = document.fullscreenElement !== null;
  fullscreenButton.innerHTML = `<i data-lucide="${isFullscreen ? "minimize" : "maximize"}" aria-hidden="true"></i>`;
  fullscreenButton.setAttribute(
    "aria-label",
    isFullscreen ? "Exit fullscreen" : "Enter fullscreen",
  );
  fullscreenButton.title = isFullscreen
    ? "Exit fullscreen"
    : "Enter fullscreen";
  createIcons({ icons });

  if (document.fullscreenElement !== null) {
    document.body.classList.add("fullscreen-active");
    showFullscreenUi();
  } else {
    if (fullscreenInactiveTimer !== undefined) {
      window.clearTimeout(fullscreenInactiveTimer);
      fullscreenInactiveTimer = undefined;
    }
    document.body.classList.remove("fullscreen-ui-hidden");
    document.body.classList.remove("fullscreen-active");
  }
};

const toggleFullscreen = (): void => {
  if (document.fullscreenElement === null) {
    void document.documentElement.requestFullscreen();
  } else {
    void document.exitFullscreen();
  }
};

fullscreenButton.addEventListener("click", toggleFullscreen);

document.addEventListener("fullscreenchange", setFullscreenIcon);
document.addEventListener("mousemove", showFullscreenUi);

video.addEventListener("play", () => setPlayIcon("pause"));
video.addEventListener("pause", () => setPlayIcon("play"));
video.addEventListener("timeupdate", updateTimeline);
video.addEventListener("durationchange", updateTimeline);
video.addEventListener("ended", () => setPlayIcon("play"));
video.addEventListener("error", () => {
  videoName.textContent = "Video could not be opened";
  emptyState.hidden = false;
  playButton.disabled = true;
  timeline.disabled = true;
});

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "o") {
    event.preventDefault();
    void openVideo();
    return;
  }

  if (event.target instanceof HTMLInputElement) {
    return;
  }

  if (event.key.toLowerCase() === "f") {
    event.preventDefault();
    toggleFullscreen();
    return;
  }

  if (playButton.disabled) {
    return;
  }

  if (event.key === "ArrowLeft") {
    event.preventDefault();
    video.currentTime = Math.max(0, video.currentTime - 10);
  } else if (event.key === "ArrowRight") {
    event.preventDefault();
    video.currentTime = Math.min(video.duration || 0, video.currentTime + 10);
  } else if (event.code === "Space") {
    event.preventDefault();
    if (video.paused) {
      void video.play();
    } else {
      video.pause();
    }
  }
});

document.addEventListener("contextmenu", (event) => event.preventDefault());
window.netizenVideo.onFileOpenRequested(loadVideo);
window.netizenVideo.notifyRendererReady();
createIcons({ icons });
