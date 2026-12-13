import { inject } from "inversify";
import { container } from "../../container";
import { EpisodeDownloadProgressPayload } from "../episode-download-stats/episode-download-statistics.types";
import { AnimeScrappingPayload } from "../anime-download-statistics/anime-download-statistics.types";
import { EpisodeDownloadEventType, AnimeDownloadEventType } from "../../shared/types/general";
import { EpisodeStatisticsAggregator } from "../episode-statistics-aggregator/episode-statistics-aggregator";
import { AnimeStatisticsAggregator } from "../anime-statistics-aggregator/anime-statistics-aggregator";

export class StatisticsAggregator {
  constructor(
    @inject(AnimeStatisticsAggregator) private animeStatisticsAggregator: AnimeStatisticsAggregator,
    @inject(EpisodeStatisticsAggregator) private episodeStatisticsAggregator: EpisodeStatisticsAggregator,
  ) {}

  recordEpisodeEvent(episodeId: string, event: EpisodeDownloadEventType, payload?: EpisodeDownloadProgressPayload) {
    this.episodeStatisticsAggregator.recordEpisodeEvent(episodeId, event, payload);
  }

  recordAnimeEvent(animeId: string, event: AnimeDownloadEventType, payload?: AnimeScrappingPayload) {
    this.animeStatisticsAggregator.recordAnimeEvent(animeId, event, payload);
  }

  getTotalSize() {
    return this.episodeStatisticsAggregator.getCurrentTotalSize();
  }

  getElapsedTime() {
    return this.animeStatisticsAggregator.getElapsedTime();
  }

  getAverageEpisodeDownloadTime() {
    return this.episodeStatisticsAggregator.getAverageEpisodeDownloadTime();
  }

  getAverageEpisodeDownloadSpeed() {
    return this.episodeStatisticsAggregator.getAverageEpisodeDownloadSpeed();
  }

  // if no already downloaded episodes, estimate based on current episode progress
  getEstimatedRemainingTime() {
    const totalEpisodes = this.animeStatisticsAggregator.getTotalEpisodes();

    if (totalEpisodes === 1) {
      return this.episodeStatisticsAggregator.getCurrentEpisodeRemainingTime();
    }

    const trackedEpisodes = this.episodeStatisticsAggregator.getTotalEpisodesTracked();

    if (trackedEpisodes === 1) {
      const estimatedTimePerEpisode =
        this.episodeStatisticsAggregator.getInProgressEpisodeSummary().elapsedTime +
        this.episodeStatisticsAggregator.getInProgressEpisodeSummary().remainingTime;

      const estimatedTotalTime = estimatedTimePerEpisode * totalEpisodes;

      return estimatedTotalTime - this.episodeStatisticsAggregator.getInProgressEpisodeSummary().elapsedTime;
    }

    const avgTime = this.episodeStatisticsAggregator.getAverageTimeFromRecentEpisodes(5) ?? 0;

    const remainingEpisodes = totalEpisodes - trackedEpisodes;

    if (remainingEpisodes < 0) return 0;

    let totalRemaining = avgTime * remainingEpisodes;

    const currentEpisodeRemaining = this.episodeStatisticsAggregator.getCurrentEpisodeRemainingTime();

    totalRemaining += currentEpisodeRemaining;

    return Math.round(totalRemaining);
  }

  getOverallSummary() {
    return {
      totalSize: this.getTotalSize(),
      animeId: this.animeStatisticsAggregator.getAnimeId(),
      downloadedEpisodes: this.episodeStatisticsAggregator.getCompletedEpisodesCount(),
      averageEpisodeSpeed: this.getAverageEpisodeDownloadSpeed(),
      averageEpisodeTime: this.getAverageEpisodeDownloadTime(),
      totalElapsedTime: this.getElapsedTime(),
      estimatedRemainingTime: this.getEstimatedRemainingTime(),
      inProgressEpisodeNumber: this.getCurrentEpisodeNumber(),
    };
  }

  getCurrentEpisodeNumber() {
    return this.episodeStatisticsAggregator.getTotalEpisodesTracked();
  }

  getInProgressEpisodeSummary() {
    return this.episodeStatisticsAggregator.getInProgressEpisodeSummary();
  }
}

container.bind(StatisticsAggregator).toSelf().inSingletonScope();
