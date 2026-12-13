import { EpisodeDownloadStatistics } from "../episode-download-stats/episode-download-statistics";
import { EpisodeDownloadProgressPayload } from "../episode-download-stats/episode-download-statistics.types";
import { EpisodeDownloadEventType } from "../../shared/types/general";
import { container } from "../../container";

export class EpisodeStatisticsAggregator {
  private episodesStatistics: Map<string, EpisodeDownloadStatistics> = new Map();

  recordEpisodeEvent(episodeId: string, event: EpisodeDownloadEventType, payload?: EpisodeDownloadProgressPayload) {
    if (!this.episodesStatistics.has(episodeId)) {
      this.episodesStatistics.set(episodeId, new EpisodeDownloadStatistics(episodeId));
    }

    this.getEpisodeStatistics(episodeId).recordEvent(event, payload);
  }

  getCurrentTotalSize() {
    return Array.from(this.episodesStatistics.values()).reduce((sum, ep) => sum + ep.getCurrentSize(), 0);
  }

  getEpisodeSummary(episodeId: string) {
    this.ensureEpisodeExists(episodeId);

    return this.getEpisodeStatistics(episodeId).getSummary();
  }

  getAverageEpisodeDownloadTime() {
    const total = Array.from(this.episodesStatistics.values())
      .filter((ep) => ep.isDownloadCompleted())
      .reduce((sum, ep) => sum + ep.getDownloadTime(), 0);

    return total / this.episodesStatistics.size;
  }

  getAverageEpisodeDownloadSpeed() {
    const totalSpeed =
      Array.from(this.episodesStatistics.values()).reduce((sum, ep) => sum + ep.getAverageDownloadSpeed(), 0) /
      this.episodesStatistics.size;

    return totalSpeed;
  }

  getTotalEpisodesTracked(): number {
    return this.episodesStatistics.size;
  }

  getCompletedEpisodesCount(): number {
    return Array.from(this.episodesStatistics.values()).filter((ep) => ep.isDownloadCompleted()).length;
  }

  getAverageTimeFromRecentEpisodes(episodesToConsider: number) {
    // Get last 5 completed episodes
    const lastCompleted = this.getLastCompletedEpisodes(episodesToConsider);

    // Get current in-progress episode
    const currentEpisode = this.getInProgressEpisode();

    // If no data to estimate from, return null
    if (lastCompleted.length === 0 && !currentEpisode) return null;

    // Calculate average from last 5 completed + estimated total time of current
    const times: number[] = lastCompleted.map((ep) => ep.getDownloadTime());

    if (currentEpisode) {
      const estimatedTotal = currentEpisode.getEstimatedTotalTime();
      if (isFinite(estimatedTotal)) {
        times.push(estimatedTotal);
      }
    }

    if (times.length === 0) return null;

    return times.reduce((sum, time) => sum + time, 0) / times.length;
  }

  getCurrentEpisodeRemainingTime() {
    const currentEpisode = this.getInProgressEpisode();

    if (!currentEpisode || currentEpisode.isDownloadCompleted()) return 0;

    const currentProgress = currentEpisode.getCurrentProgress();
    if (currentProgress <= 0) return 0;

    const currentElapsed = currentEpisode.getDownloadTime();
    const currentEstimatedTotal = currentElapsed / (currentProgress / 100);

    return Math.max(0, currentEstimatedTotal - currentElapsed);
  }

  getInProgressEpisodeSummary() {
    this.ensureDownloadDataExists();

    return this.getInProgressEpisode()!.getSummary();
  }

  private getLastCompletedEpisodes(count: number) {
    const completed = Array.from(this.episodesStatistics.values()).filter((ep) => ep.isDownloadCompleted());

    return completed.slice(-count);
  }

  private getInProgressEpisode() {
    const inProgressEpisode = Array.from(this.episodesStatistics.values())[this.episodesStatistics.size - 1];

    return inProgressEpisode ?? null;
  }

  private ensureDownloadDataExists() {
    if (this.episodesStatistics.size === 0) {
      throw new Error("No episode download statistics available");
    }
  }

  private ensureEpisodeExists(episodeId: string) {
    if (!this.episodesStatistics.has(episodeId)) {
      throw new Error(`No statistics found for episode ID: ${episodeId}`);
    }
  }

  private getEpisodeStatistics(episodeId: string) {
    this.ensureEpisodeExists(episodeId);
    return this.episodesStatistics.get(episodeId)!;
  }
}

container.bind(EpisodeStatisticsAggregator).toSelf().inSingletonScope();

// TODO: SMTH is not right with speed calculation
