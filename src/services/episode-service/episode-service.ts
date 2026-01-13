import { inject } from "inversify";
import { SubtitleDownloader } from "../subtitle-downloader/subtitle-downloader";
import { VideoDownloader } from "../video-downloader/video-downloader";
import { container } from "../../container";
import { AniwatchScraper } from "../../scrapers/aniwatch-scraper/aniwatch-scraper";

import path from "path";
import { EpisodeProgressLoggerFactory } from "../episode-progress-logger";
import { PlaylistService } from "../playlist-service/playlist-service";
import sanitizePath from "../../shared/utils/sanitize-path";
import { retryWrapper } from "../../shared/utils/retry-wrapper";
import { DownloadStatsService, EpisodeStats } from "../download-stats-service/download-stats-service";
import { DownloadProgressLogger } from "../anime-progress-logger";

interface DownloadOptions {
  episodeId: string;
  basePath: string;
  fileName: string;
}

export class EpisodeService {
  constructor(
    @inject(PlaylistService) private playlistService: PlaylistService,
    @inject(AniwatchScraper) private aniwatchScraper: AniwatchScraper,
    @inject(VideoDownloader) private videoDownloader: VideoDownloader,
    @inject(SubtitleDownloader) private subtitleDownloader: SubtitleDownloader,
    @inject(EpisodeStats) private episodeStats: EpisodeStats,
    @inject(DownloadStatsService) private downloadStatsService: DownloadStatsService
  ) {}

  async download(options: DownloadOptions): Promise<void> {
    this.episodeStats.markStarted();
    this.downloadStatsService.addEpisode(this.episodeStats);

    DownloadProgressLogger.logEpisodeDownloadStatus({
      status: "scraping",
      title: options.fileName,
    });

    const sources = await this.aniwatchScraper.getCurrentAnimeEpisodeSources(options.episodeId);

    // For now quality argument is not implemented, so we always take the best quality
    const source = await this.playlistService.getPlaylistSource(sources.masterPlaylistUrl, "best");

    const sanitizedTitle = sanitizePath(options.fileName);

    const resultVideoFilePath = path.join(options.basePath, `${sanitizedTitle}.mp4`);

    DownloadProgressLogger.logEpisodeDownloadStatus({
      status: "downloading",
      title: options.fileName,
      quality: source.quality,
      progressPercent: this.episodeStats.currentProgress,
      speedBytesPerSec: this.episodeStats.getAverageDownloadSpeed()!,
      etaMs: this.episodeStats.getEstimatedDownloadRemainingTime()!,
      elapsedMs: this.episodeStats.getElapsedTimeSinceDownloadStart(),
    });

    await this.subtitleDownloader.download({
      folderPath: options.basePath,
      urls: sources.subtitleUrls,
      title: sanitizedTitle,
    });

    this.episodeStats.markDownloadStarted();

    await this.videoDownloader.download({
      playlistFileUrl: source.url,
      outputPath: resultVideoFilePath,
      onProgress: (progress) => {
        this.episodeStats.setDownloadProgress(progress);
      },
    });

    this.episodeStats.markDownloadFinished();
    this.episodeStats.markFinished();

    DownloadProgressLogger.logEpisodeDownloadStatus({
      status: "completed",
      title: options.fileName,
      elapsedMs: this.episodeStats.getElapsedTimeSinceDownloadStart(),
    });
  }
}

container.bind(EpisodeService).toSelf();
