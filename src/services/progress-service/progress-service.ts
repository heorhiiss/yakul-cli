import { EventEmitter } from "eventemitter3";
import { inject } from "inversify";
import { StatisticsAggregator } from "../statistics-aggregator/statistics-aggregator";
import { EpisodeDownloadProgressPayload } from "../episode-download-stats/episode-download-statistics.types";
import { AnimeScrappingPayload } from "../anime-download-statistics/anime-download-statistics.types";
import { EpisodeDownloadEventType, AnimeDownloadEventType } from "../../shared/types/general";
import { container } from "../../container";

export class ProgressService extends EventEmitter<Record<EpisodeDownloadEventType | AnimeDownloadEventType, []>> {
  constructor(@inject(StatisticsAggregator) private statisticsAggregator: StatisticsAggregator) {
    super();
  }

  recordEpisodeProgress(episodeId: string, status: EpisodeDownloadEventType, payload?: EpisodeDownloadProgressPayload) {
    this.emit(status);
    this.statisticsAggregator.recordEpisodeEvent(episodeId, status, payload);
  }

  recordAnimeProgress(animeId: string, status: AnimeDownloadEventType, payload?: AnimeScrappingPayload) {
    this.emit(status);
    this.statisticsAggregator.recordAnimeEvent(animeId, status, payload);
  }

  getInProgressEpisodeSummary() {
    return this.statisticsAggregator.getInProgressEpisodeSummary();
  }

  getOverallProgress() {
    return this.statisticsAggregator.getOverallSummary();
  }
}

container.bind(ProgressService).toSelf().inSingletonScope();
