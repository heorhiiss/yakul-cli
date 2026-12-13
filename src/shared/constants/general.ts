export const EPISODE_EVENTS = {
  DOWNLOAD_INITIALIZED: "episode:download_initialized",
  SCRAPING_STARTED: "episode:scraping_started",
  SCRAPING_FINISHED: "episode:scraping_finished",
  SCRAPING_FAILED: "episode:scraping_failed",
  SUBTITLES_DOWNLOAD_STARTED: "episode:subtitles_download_started",
  SUBTITLES_DOWNLOAD_FINISHED: "episode:subtitles_download_finished",
  SUBTITLES_DOWNLOAD_FAILED: "episode:subtitles_download_failed",
  SUBTITLES_DOWNLOAD_SKIPPED: "episode:subtitles_download_skipped",
  VIDEO_DOWNLOAD_STARTED: "episode:video_download_started",
  VIDEO_PROGRESS_UPDATED: "episode:video_progress_updated",
  VIDEO_DOWNLOAD_FINISHED: "episode:video_download_finished",
  VIDEO_DOWNLOAD_FAILED: "episode:video_download_failed",
  DOWNLOAD_FINISHED: "episode:download_finished",
  DOWNLOAD_FAILED: "episode:download_failed",
  FORMATTING_FINISHED: "episode:formatting_finished",
  FORMATTING_STARTED: "episode:formatting_started",
} as const;

export const ANIME_EVENTS = {
  DOWNLOAD_INITIALIZED: "anime:download_initialized",
  SCRAPING_STARTED: "anime:scraping_started",
  SCRAPING_FINISHED: "anime:scraping_finished",
  SCRAPING_FAILED: "anime:scraping_failed",
  DOWNLOAD_STARTED: "anime:download_started",
  DOWNLOAD_FINISHED: "anime:download_finished",
  DOWNLOAD_FAILED: "anime:download_failed",
} as const;

export const CLI_COLORS = {
  RESET: "\x1b[0m",
  BRIGHT: "\x1b[1m",
  CYAN: "\x1b[36m",
  GREEN: "\x1b[32m",
  YELLOW: "\x1b[33m",
  RED: "\x1b[31m",
  GRAY: "\x1b[90m",
};
