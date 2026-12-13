import { EpisodeDownloadSummary } from "../episode-download-stats/episode-download-statistics.types";

export interface AnimeDownloadSummary {
  animeId: string;
  downloadedEpisodes: number;
  totalSize: number;
  averageEpisodeSpeed: number | null;
  averageEpisodeTime: number | null;
  totalElapsedTime: number;
  estimatedRemainingTime: number | null;
}
