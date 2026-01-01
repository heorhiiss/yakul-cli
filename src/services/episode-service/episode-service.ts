import { inject } from "inversify";
import { SubtitleDownloader } from "../subtitle-downloader/subtitle-downloader";
import { VideoDownloader } from "../video-downloader/video-downloader";
import { container } from "../../container";
import { AniwatchScraper } from "../../scrapers/aniwatch-scraper/aniwatch-scraper";

import path from "path";
import { EpisodeProgressLoggerFactory } from "../episode-progress-logger";
import { PlaylistParser } from "../playlist-parser/playlist-parser";
import sanitizePath from "../../shared/utils/sanitize-path";

interface DownloadOptions {
  episodeId: string;
  basePath: string;
  fileName: string;
}

interface Metadata {
  title?: string;
  show?: string;
  episodeNumber?: string;
  year?: string;
}

export class EpisodeService {
  constructor(
    @inject(PlaylistParser) private playlistParser: PlaylistParser,
    @inject(AniwatchScraper) private aniwatchScraper: AniwatchScraper,
    @inject(VideoDownloader) private videoDownloader: VideoDownloader,
    @inject(SubtitleDownloader) private subtitleDownloader: SubtitleDownloader,
    @inject(EpisodeProgressLoggerFactory) private progressFactory: EpisodeProgressLoggerFactory
  ) {}

  async download(options: DownloadOptions): Promise<void> {
    const sources = await this.aniwatchScraper.getCurrentAnimeEpisodeSources(options.episodeId);

    const preferredSourceUrl = await this.playlistParser.parse(sources.masterPlaylistUrl);

    const sanitizedTitle = sanitizePath(options.fileName);

    const resultVideoFilePath = path.join(options.basePath, `${sanitizedTitle}.mp4`);

    const progressLogger = this.progressFactory.create(options.fileName);

    progressLogger.onStart();

    await this.subtitleDownloader.download({
      folderPath: options.basePath,
      urls: sources.subtitleUrls,
      title: sanitizedTitle,
    });

    await this.videoDownloader.download({
      playlistFileUrl: preferredSourceUrl,
      outputPath: resultVideoFilePath,
      onProgress: progressLogger.onProgress.bind(progressLogger),
    });

    progressLogger.onComplete();
  }
}

container.bind(EpisodeService).toSelf();
