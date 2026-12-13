import { container } from "../../container";
import { EPISODE_EVENTS } from "../../shared/constants/general";
import { EpisodeDownloadEventType } from "../../shared/types/general";
import { StatisticsEventsAggregator } from "../statistics-events-aggregator/statistics-events-aggregator";
import { EpisodeDownloadProgressPayload, EpisodeDownloadSummary } from "./episode-download-statistics.types";

export class EpisodeDownloadStatistics extends StatisticsEventsAggregator<
  EpisodeDownloadEventType,
  EpisodeDownloadProgressPayload
> {
  private downloadedBytes = 0;
  private currentProgress = 0;

  constructor(private readonly episodeId: string) {
    super();
  }

  recordEvent(event: EpisodeDownloadEventType, payload?: EpisodeDownloadProgressPayload) {
    this.addEvent(event, payload);

    if (payload) {
      this.downloadedBytes = payload.bytes;
      this.currentProgress = payload.percents;
    }
  }

  getDownloadTime() {
    return this.getTimeSinceDownloadStart();
  }

  getCurrentSize() {
    return this.downloadedBytes;
  }

  isDownloadCompleted() {
    return !!this.getFinishedAt();
  }

  getCurrentProgress() {
    return this.currentProgress;
  }

  getEpisodeId() {
    return this.episodeId;
  }

  getEstimatedTotalTime(): number {
    if (this.isDownloadCompleted()) {
      return this.getDownloadTime();
    }

    if (this.currentProgress <= 0) return Infinity;

    const elapsed = this.getTimeSinceDownloadStart();
    const progressRatio = this.currentProgress / 100;

    return elapsed / progressRatio;
  }

  getAverageDownloadSpeed() {
    this.ensureStarted();

    const elapsedMs = this.getTimeSinceDownloadStart();

    if (elapsedMs === 0 || this.downloadedBytes === 0) return 0;

    return this.downloadedBytes / (elapsedMs / 1000);
  }

  getSummary(): EpisodeDownloadSummary {
    this.ensureStarted();

    return {
      episodeId: this.episodeId,
      size: this.getCurrentSize(),
      elapsedTime: this.getTimeSinceStart(),
      isDownloaded: this.isDownloadCompleted(),
      progressPercent: this.getCurrentProgress(),
      remainingTime: this.getEstimatedDownloadRemainingTime()!,
      averageDownloadSpeed: this.getAverageDownloadSpeed()!,
      status: this.getStatus(),
    };
  }

  private getTimeSinceStart() {
    this.ensureStarted();

    const end = this.getFinishedAt() ?? Date.now();
    return end - this.getStartedAt()!;
  }

  private getTimeSinceDownloadStart() {
    this.ensureStarted();

    const end = this.getVideoDownloadFinishedAt() ?? Date.now();
    return end - this.getVideoDownloadStartedAt()!;
  }

  private getEstimatedDownloadRemainingTime() {
    this.ensureStarted();

    if (this.currentProgress <= 0) return Infinity;

    const elapsed = this.getTimeSinceDownloadStart();
    const progressRatio = this.currentProgress / 100;

    const totalEstimated = elapsed / progressRatio;

    return Math.max(0, totalEstimated - elapsed);
  }

  private getStatus() {
    return this.getLastEvent()!.event;
  }

  private getStartedAt() {
    const startedEvent = this.getEvent(EPISODE_EVENTS.DOWNLOAD_INITIALIZED)?.timestamp ?? null;
    return startedEvent;
  }

  private getFinishedAt() {
    const startedEvent = this.getEvent(EPISODE_EVENTS.DOWNLOAD_FINISHED)?.timestamp ?? null;
    return startedEvent;
  }

  private getVideoDownloadStartedAt() {
    const startedEvent = this.getEvent(EPISODE_EVENTS.VIDEO_DOWNLOAD_STARTED)?.timestamp ?? null;
    return startedEvent;
  }

  private getVideoDownloadFinishedAt() {
    const startedEvent = this.getEvent(EPISODE_EVENTS.VIDEO_DOWNLOAD_FINISHED)?.timestamp ?? null;
    return startedEvent;
  }

  private ensureStarted() {
    if (!this.getEvent(EPISODE_EVENTS.DOWNLOAD_INITIALIZED)) {
      throw new Error("Download has not started yet");
    }
  }
}

container.bind(EpisodeDownloadStatistics).toSelf().inTransientScope();
