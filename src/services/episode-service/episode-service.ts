import { inject } from "inversify";
import { SubtitleDownloader } from "../subtitle-downloader/subtitle-downloader";
import { VideoDownloader } from "../video-downloader/video-downloader";
import { container } from "../../container";
import { AniwatchScraper } from "../../scrapers/aniwatch-scraper/aniwatch-scraper";

import path from "path";
import { PlaylistService } from "../playlist-service/playlist-service";
import sanitizePath from "../../shared/utils/sanitize-path";
import EventEmitter from "events";
import { EpisodeDownloadOptions, EpisodeServiceEvents } from "./episode-service.types";
import { ProgressService } from "../progress-service/progress-service";
import { EPISODE_EVENTS } from "../../shared/constants/general";

export class EpisodeService extends EventEmitter<EpisodeServiceEvents> {
  constructor(
    @inject(PlaylistService) private playlistService: PlaylistService,
    @inject(AniwatchScraper) private aniwatchScraper: AniwatchScraper,
    @inject(VideoDownloader) private videoDownloader: VideoDownloader,
    @inject(ProgressService) private progressService: ProgressService,
    @inject(SubtitleDownloader) private subtitleDownloader: SubtitleDownloader,
  ) {
    super();
  }

  async download(options: EpisodeDownloadOptions): Promise<void> {
    this.progressService.recordEpisodeProgress(options.episodeId, EPISODE_EVENTS.DOWNLOAD_INITIALIZED);
    this.progressService.recordEpisodeProgress(options.episodeId, EPISODE_EVENTS.SCRAPING_STARTED);

    const sources = await this.aniwatchScraper.getCurrentAnimeEpisodeSources(options.episodeId);

    // For now quality argument is not implemented, so we always take the best quality
    const source = await this.playlistService.getPlaylistSource(sources.masterPlaylistUrl, "best");

    const sanitizedTitle = sanitizePath(options.fileName);

    const resultVideoFilePath = path.join(options.basePath, `${sanitizedTitle}.mp4`);

    this.progressService.recordEpisodeProgress(options.episodeId, EPISODE_EVENTS.SCRAPING_FINISHED);
    this.progressService.recordEpisodeProgress(options.episodeId, EPISODE_EVENTS.SUBTITLES_DOWNLOAD_STARTED);

    await this.subtitleDownloader.download({
      folderPath: options.basePath,
      urls: sources.subtitleUrls,
      title: options.fileName,
    });

    this.progressService.recordEpisodeProgress(options.episodeId, EPISODE_EVENTS.VIDEO_DOWNLOAD_STARTED);

    await this.videoDownloader.download({
      playlistFileUrl: source.url,
      outputPath: resultVideoFilePath,
      onDowloadProgress: (progress) => {
        this.progressService.recordEpisodeProgress(options.episodeId, EPISODE_EVENTS.VIDEO_PROGRESS_UPDATED, progress);
      },
      onDownloadCompleted: () => {
        this.progressService.recordEpisodeProgress(options.episodeId, EPISODE_EVENTS.VIDEO_DOWNLOAD_FINISHED);
        this.progressService.recordEpisodeProgress(options.episodeId, EPISODE_EVENTS.FORMATTING_STARTED);
      },
      onFormattingCompleted: () => {
        this.progressService.recordEpisodeProgress(options.episodeId, EPISODE_EVENTS.FORMATTING_FINISHED);
      },
    });

    this.progressService.recordEpisodeProgress(options.episodeId, EPISODE_EVENTS.DOWNLOAD_FINISHED);
  }
}

container.bind(EpisodeService).toSelf().inSingletonScope();
