import { container } from "../../container";
import { AnimeDownloadEventType } from "../../shared/types/general";
import { AnimeDownloadStatistics } from "../anime-download-statistics/anime-download-statistics";
import { AnimeScrappingPayload } from "../anime-download-statistics/anime-download-statistics.types";

export class AnimeStatisticsAggregator {
  private animeStatistics: AnimeDownloadStatistics | null = null;

  recordAnimeEvent(animeId: string, event: AnimeDownloadEventType, payload?: AnimeScrappingPayload) {
    if (!this.animeStatistics) {
      this.animeStatistics = new AnimeDownloadStatistics(animeId);
    }

    this.getAnime().recordEvent(event, payload);
  }

  getElapsedTime() {
    return this.getAnime().getTimeSinceStart();
  }

  getSummary() {
    return this.getAnime().getSummary();
  }

  getTotalEpisodes() {
    return this.getAnime().getTotalEpisodes();
  }

  getAnimeId() {
    return this.getAnime().getSummary().animeId;
  }

  private getAnime() {
    this.ensureStarted();
    return this.animeStatistics!;
  }

  private ensureStarted() {
    if (!this.animeStatistics) {
      throw new Error("Anime download has not started yet");
    }
  }
}

container.bind(AnimeStatisticsAggregator).toSelf().inSingletonScope();
