import { EpisodeDownloadEventType } from "../../shared/types/general";

export type EpisodeStatus = "downloading" | "completed" | "scraping" | "error";

export interface EpisodeDownloadSummary {
  size: number;
  status: EpisodeDownloadEventType;
  episodeId: string;
  elapsedTime: number;
  isDownloaded: boolean;
  remainingTime: number;
  progressPercent: number;
  averageDownloadSpeed: number;
}

export type EpisodeDownloadProgressPayload = { percents: number; bytes: number };
