import { container } from "../../container";

export class DownloadStatsService {
  startedAt: number | null = null;
  finishedAt: number | null = null;

  private statsPerEpisode: EpisodeStats[] = [];

  markStarted() {
    this.startedAt = Date.now();
  }

  markFinished() {
    this.finishedAt = Date.now();
  }

  addEpisode(stats: EpisodeStats) {
    this.statsPerEpisode.push(stats);
  }

  getElapsedTime(): number {
    if (!this.startedAt) throw new Error();

    const end = this.finishedAt ?? Date.now();
    return end - this.startedAt;
  }

  getAverageEpisodeDownloadTime(): number | null {
    const completed = this.getCompletedEpisodes();

    if (completed.length === 0) return null;

    const total = completed.reduce((sum, ep) => sum + ep.getElapsedTimeSinceInitialization(), 0);

    return total / completed.length;
  }

  getCompletedEpisodes(): EpisodeStats[] {
    return this.statsPerEpisode.filter((ep) => ep.finishedAt !== null);
  }

  getAverageEpisodeDownloadSpeed(): number | null {
    const completed = this.getCompletedEpisodes();
    if (completed.length === 0) return null;

    const totalBytes = completed.reduce((sum, ep) => sum + ep.downloadedBytes, 0);
    const totalTimeMs = completed.reduce((sum, ep) => sum + (ep.getElapsedTimeSinceDownloadStart() ?? 0), 0);

    if (totalTimeMs <= 0) return null;

    return totalBytes / (totalTimeMs / 1000);
  }

  getEpisodeStats(episodeNumber: number) {
    return this.statsPerEpisode.find((_, index) => index === episodeNumber);
  }
}

container.bind(DownloadStatsService).toSelf().inSingletonScope();

export class EpisodeStats {
  startedAt: number | null = null;
  finishedAt: number | null = null;
  downloadStartedAt: number | null = null;
  downloadFinishedAt: number | null = null;
  downloadedBytes = 0;
  currentProgress = 0;
  errorCount = 0;

  markDownloadStarted() {
    this.downloadStartedAt = Date.now();
  }

  markDownloadFinished() {
    this.downloadFinishedAt = Date.now();
  }

  markStarted() {
    this.startedAt = Date.now();
  }

  markFinished() {
    this.finishedAt = Date.now();
    this.currentProgress = 100;
  }

  setDownloadProgress(progressObject: { bytes: number; percents: number }) {
    this.currentProgress = Math.min(Math.max(progressObject.percents, 0), 100);
    this.downloadedBytes = progressObject.bytes;
  }

  recordError() {
    this.errorCount += 1;
  }

  getElapsedTimeSinceInitialization(): number {
    if (!this.startedAt) throw new Error();

    const end = this.finishedAt ?? Date.now();
    return end - this.startedAt;
  }

  getElapsedTimeSinceDownloadStart(): number {
    if (!this.downloadStartedAt) throw new Error();

    const end = this.downloadFinishedAt ?? Date.now();
    return end - this.downloadStartedAt;
  }

  getEstimatedDownloadRemainingTime(): number | null {
    if (this.currentProgress <= 0) return null;

    const elapsed = this.getElapsedTimeSinceDownloadStart();
    const progressRatio = this.currentProgress / 100;

    const totalEstimated = elapsed / progressRatio;

    return Math.max(0, totalEstimated - elapsed);
  }

  getAverageDownloadSpeed(): number | null {
    const elapsedMs = this.getElapsedTimeSinceDownloadStart();
    if (elapsedMs <= 0 || this.downloadedBytes <= 0) return null;

    return this.downloadedBytes / (elapsedMs / 1000); // bytes per second
  }
}

container.bind(EpisodeStats).toSelf().inTransientScope();
