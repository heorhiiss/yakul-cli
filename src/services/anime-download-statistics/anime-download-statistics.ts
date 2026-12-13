import { ANIME_EVENTS } from "../../shared/constants/general";
import { AnimeDownloadEventType } from "../../shared/types/general";
import { StatisticsEventsAggregator } from "../statistics-events-aggregator/statistics-events-aggregator";
import { AnimeScrappingPayload } from "./anime-download-statistics.types";

export class AnimeDownloadStatistics extends StatisticsEventsAggregator<AnimeDownloadEventType, AnimeScrappingPayload> {
  constructor(private readonly animeId: string) {
    super();
  }

  recordEvent(event: AnimeDownloadEventType, payload?: AnimeScrappingPayload) {
    this.addEvent(event, payload);
  }

  getTotalEpisodes() {
    const scrapingFinishedEvent = this.getEvent(ANIME_EVENTS.SCRAPING_FINISHED);
    return scrapingFinishedEvent?.payload?.totalEpisodes ?? 0;
  }

  getStartedAt() {
    const startedEvent = this.getEvent(ANIME_EVENTS.DOWNLOAD_INITIALIZED)?.timestamp ?? null;
    return startedEvent;
  }

  getFinishedAt() {
    const startedEvent = this.getEvent(ANIME_EVENTS.DOWNLOAD_FINISHED)?.timestamp ?? null;
    return startedEvent;
  }

  getTimeSinceStart(): number {
    this.ensureStarted();

    const end = this.getFinishedAt() ?? Date.now();
    return end - this.getStartedAt()!;
  }

  getSummary() {
    this.ensureStarted();

    return {
      animeId: this.animeId,
      status: this.getStatus(),
      totalEpisodes: this.getTotalEpisodes(),
      isCompleted: this.isCompleted(),
      elapsedTime: this.getTimeSinceStart(),
    };
  }

  private getStatus() {
    return this.getLastEvent()!.event;
  }

  private isCompleted() {
    return !!this.getFinishedAt();
  }

  private ensureStarted() {
    if (!this.getEvent(ANIME_EVENTS.DOWNLOAD_STARTED)) {
      throw new Error("Download has not started yet");
    }
  }
}
