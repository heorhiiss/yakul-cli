import { inject } from "inversify";
import { container } from "../../container";
import { AnimeDownloadContext } from "../anime-download-context/anime-download-context";
import { DownloadProgressLogger } from "../download-progress-logger/download-progress-logger";
import { ProgressService } from "../progress-service/progress-service";
import { ANIME_EVENTS } from "../../shared/constants/general";
import { ShutdownManager } from "../../core/shutdown-manager/shutdown-manager";
import { DownloadProgressLoggerFactory } from "../download-progress-logger/download-progress-logger.factory";

const CLI_RERENDER_INTERVAL = 1000;

export class DownloadLogger {
  intervalId: NodeJS.Timeout = null!;
  downloadProgressLogger: DownloadProgressLogger = null!;

  constructor(
    @inject(ProgressService) private progressService: ProgressService,
    @inject(ShutdownManager) private shutdownManager: ShutdownManager,
    @inject(AnimeDownloadContext) private animeDownloadContext: AnimeDownloadContext,
    @inject(DownloadProgressLoggerFactory) private downloadProgressLoggerFactory: DownloadProgressLoggerFactory,
  ) {}

  initialize() {
    this.progressService.on(ANIME_EVENTS.SCRAPING_FINISHED, () => {
      this.downloadProgressLogger = this.downloadProgressLoggerFactory.create(this.animeDownloadContext.getFormat());

      this.downloadProgressLogger.logDownloadStartDetails({
        title: this.animeDownloadContext.getTitle(),
        outputPath: this.animeDownloadContext.getOutputPath(),
      });
    });

    this.progressService.on(ANIME_EVENTS.DOWNLOAD_STARTED, () => {
      this.intervalId = setInterval(() => {
        const overallSummary = this.progressService.getOverallProgress();
        const episodeSummary = this.progressService.getInProgressEpisodeSummary();

        this.downloadProgressLogger.logDownloadProgressUpdate({
          inProgressEpisodeStats: {
            remainingTime: episodeSummary.remainingTime,
            downloadSpeed: episodeSummary.averageDownloadSpeed,
            status: episodeSummary.status,
            progressPercent: episodeSummary.progressPercent,
          },
          overallStats: {
            downloadedEpisodes: overallSummary.downloadedEpisodes,
            totalEpisodes: this.animeDownloadContext.getNumberOfEpisodes(),
            elapsedTime: overallSummary.totalElapsedTime,
            remainingTime: overallSummary.estimatedRemainingTime,
            downloadSpeed: overallSummary.averageEpisodeSpeed,
            currentEpisode: overallSummary.inProgressEpisodeNumber,
          },
        });

        this.shutdownManager.registerShutdownCallback(() => clearInterval(this.intervalId));
      }, CLI_RERENDER_INTERVAL);
    });

    this.progressService.on(ANIME_EVENTS.DOWNLOAD_FINISHED, () => {
      clearInterval(this.intervalId);

      const summary = this.progressService.getOverallProgress();

      this.downloadProgressLogger.logDownloadFinishSummary({
        elapsedTime: summary.totalElapsedTime,
        totalEpisodes: this.animeDownloadContext.getNumberOfEpisodes(),
        averageSpeed: summary.averageEpisodeSpeed,
        downloadedEpisodes: summary.downloadedEpisodes,
        totalSize: summary.totalSize,
        status: "SUCCESS",
      });
    });
  }
}

container.bind(DownloadLogger).toSelf().inSingletonScope();
