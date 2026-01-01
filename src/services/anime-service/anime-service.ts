import "reflect-metadata";

import path from "path";
import { inject, injectable } from "inversify";
import { container } from "../../container";
import { AniwatchScraper } from "../../scrapers/aniwatch-scraper/aniwatch-scraper";
import { EpisodeService } from "../episode-service/episode-service";
import { formatEpisodeNumber } from "../../shared/utils/format-episode-number";
import { EpisodeData } from "../../shared/types";
import { AnimeProgressLoggerFactory } from "../anime-progress-logger";

export class AnimeService {
  constructor(
    @inject(AniwatchScraper) private aniwatchScraper: AniwatchScraper,
    @inject(EpisodeService) private episodeService: EpisodeService,
    @inject(AnimeProgressLoggerFactory) private animeProgressLoggerFactory: AnimeProgressLoggerFactory
  ) {}

  async download(animeId: string, downloadPath: string): Promise<void> {
    const basePath = path.resolve(downloadPath);

    await this.aniwatchScraper.navigateToAnime(animeId);

    const episodes = await this.aniwatchScraper.getCurrentAnimeEpisodesList();
    const format = await this.aniwatchScraper.getCurrentAnimeFormat();
    const title = await this.aniwatchScraper.getCurrentAnimeTitle();

    const progressLogger = this.animeProgressLoggerFactory.create({
      episodesCount: episodes.length,
      animeName: title,
      format: format,
    });

    progressLogger.onStart();

    if (format === "movie") {
      await this.downloadMovie(episodes[0], basePath);
    } else {
      await this.downloadSeries(episodes, basePath);
    }

    progressLogger.onComplete();
  }

  private async downloadMovie(episodeData: EpisodeData, basePath: string) {
    await this.episodeService.download({
      episodeId: episodeData.id,
      basePath: basePath,
      fileName: episodeData.title,
    });
  }

  private async downloadSeries(episodes: EpisodeData[], basePath: string) {
    for (const ep of episodes) {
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
