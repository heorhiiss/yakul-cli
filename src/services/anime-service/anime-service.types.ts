import { EpisodeDownloadSummary } from "../episode-download-stats/episode-download-statistics.types";
import { AnimeDownloadSummary } from "../statistics-aggregator/statistics-aggregator.types";

export type AnimeServiceBaseEventPayload = { animeId: string };

export type AnimeServiceProgressEventPayload = {
  overall: AnimeDownloadSummary;
  currentEpisode: EpisodeDownloadSummary;
};

export interface AnimeServiceEvents {
  start: [AnimeServiceBaseEventPayload];
  finish: [AnimeDownloadSummary];
  scraped: [AnimeServiceBaseEventPayload];
  progress: [AnimeServiceProgressEventPayload];
}
