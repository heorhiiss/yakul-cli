import "reflect-metadata";

import path from "path";
import { inject } from "inversify";
import { container } from "../../container";
import { AniwatchScraper } from "../../scrapers/aniwatch-scraper/aniwatch-scraper";
import { EpisodeService } from "../episode-service/episode-service";
import { formatEpisodeNumber } from "../../shared/utils/format-episode-number";
import { EpisodeData } from "../../shared/types/general";
import { EventEmitter } from "eventemitter3";
import { AnimeDownloadContext } from "../anime-download-context/anime-download-context";
import { AnimeServiceEvents } from "./anime-service.types";
import { ProgressService } from "../progress-service/progress-service";
import { ANIME_EVENTS } from "../../shared/constants/general";

export class AnimeService extends EventEmitter<AnimeServiceEvents> {
  constructor(
    @inject(EpisodeService) private episodeService: EpisodeService,
    @inject(AniwatchScraper) private aniwatchScraper: AniwatchScraper,
    @inject(AnimeDownloadContext) private animeDownloadContext: AnimeDownloadContext,
    @inject(ProgressService) private progressService: ProgressService,
  ) {
    super();
  }

  async download(animeId: string, downloadPath: string): Promise<void> {
    this.progressService.recordAnimeProgress(animeId, ANIME_EVENTS.DOWNLOAD_INITIALIZED);

    const basePath = path.resolve(downloadPath);

    this.animeDownloadContext.initialize(animeId);

    this.animeDownloadContext.setOutputPath(basePath);

    this.progressService.recordAnimeProgress(animeId, ANIME_EVENTS.SCRAPING_STARTED);

    await this.aniwatchScraper.navigateToAnime(animeId);

    const episodes = await this.aniwatchScraper.getCurrentAnimeEpisodesList();
    const format = await this.aniwatchScraper.getCurrentAnimeFormat();
    const title = await this.aniwatchScraper.getCurrentAnimeTitle();

    this.animeDownloadContext.setTitle(title);
    this.animeDownloadContext.setFormat(format);
    this.animeDownloadContext.setNumberOfEpisodes(episodes.length);

    this.progressService.recordAnimeProgress(animeId, ANIME_EVENTS.SCRAPING_FINISHED, {
      totalEpisodes: episodes.length,
    });
    this.progressService.recordAnimeProgress(animeId, ANIME_EVENTS.DOWNLOAD_STARTED);

    if (format === "movie") {
      await this.downloadMovie(episodes[0], basePath);
    } else {
      await this.downloadSeries(episodes, basePath);
    }

    this.progressService.recordAnimeProgress(animeId, ANIME_EVENTS.DOWNLOAD_FINISHED);
  }

  private async downloadMovie(episodeData: EpisodeData, basePath: string) {
    await this.episodeService.download({
      episodeId: episodeData.id,
      basePath: basePath,
      fileName: episodeData.title,
    });
  }

  private async downloadSeries(episodes: EpisodeData[], basePath: string) {
    for (const ep of episodes.filter((ep) => ep.number === 3)) {
      const episodeFolderPath = path.join(basePath, formatEpisodeNumber(ep.number));

      await this.episodeService.download({
        episodeId: ep.id,
        basePath: episodeFolderPath,
        fileName: formatEpisodeNumber(ep.number),
      });
    }
  }
}

container.bind(AnimeService).toSelf().inSingletonScope();
