import { EpisodeDownloadEventType } from "../../shared/types/general";

export type EpisodeLogData = EpisodeScrapingData | EpisodeDownloadingData | EpisodeCompletedData | EpisodeErrorData;

export interface EpisodeScrapingData {
  status: "scraping";
  title: string;
}

export interface EpisodeDownloadingData {
  status: "downloading";
  title: string;
  quality: number;

  progressPercent: number;
  speedBytesPerSec: number;
  etaMs: number;
  elapsedMs: number;
}

export interface EpisodeCompletedData {
  status: "completed";
  title: string;
  elapsedMs?: number;
}

export interface EpisodeErrorData {
  status: "error";
  title: string;
  message?: string;
}

export interface DownloadStartData {
  title: string;
  outputPath: string;
}

export interface DownloadFinishData {
  totalEpisodes: number;
  downloadedEpisodes: number;
  elapsedTime: number;
  totalSize: number;
  averageSpeed: number;
  status: "SUCCESS" | "ERROR";
}

export interface DownloadProgressOverallData {
  elapsedTime: number;
  remainingTime: number;
  downloadSpeed: number;
  totalEpisodes: number;
  downloadedEpisodes: number;
  currentEpisode: number;
}

export interface DownloadProgressEpisodeData {
  status: EpisodeDownloadEventType;
  progressPercent: number;
  remainingTime: number;
  downloadSpeed: number;
}

export interface DownloadProgressData {
  inProgressEpisodeStats: DownloadProgressEpisodeData;
  overallStats: DownloadProgressOverallData;
}
