import { EpisodeDownloadSummary } from "../episode-download-stats/episode-download-statistics.types";

export type EpisodeServiceBaseEventPayload = { episodeId: string };

export interface EpisodeDownloadOptions {
  episodeId: string;
  basePath: string;
  fileName: string;
}

export interface EpisodeServiceEvents {
  start: [EpisodeServiceBaseEventPayload];
  finish: [EpisodeDownloadSummary];
  progress: [EpisodeDownloadSummary];
}
