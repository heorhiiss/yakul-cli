import "reflect-metadata";

import { inject, injectable } from "inversify";
import path from "path";
import { container } from "../../container";
import { AniwatchScraper } from "../scrapers/aniwatch-scraper";
import { EpisodeService } from "../episode-service/episode-service";
import { formatEpisodeNumber } from "../../utils/format-episode-number";
import { EpisodeData } from "../../core/types";
import { AnimeProgressLoggerFactory } from "../anime-progress-logger";

@injectable()
export class AnimeService {
  constructor(
    @inject(AniwatchScraper) private aniwatchScraper: AniwatchScraper,
    @inject(EpisodeService) private episodeService: EpisodeService,
    @inject(AnimeProgressLoggerFactory) private animeProgressLoggerFactory: AnimeProgressLoggerFactory
  ) {}

  async download(animeId: string, downloadPath: string): Promise<void> {
    const basePath = path.resolve(downloadPath);

    await this.aniwatchScraper.openAnimePage(animeId);

    const format = await this.aniwatchScraper.getFormat();
    const episodes = await this.aniwatchScraper.getEpisodesList();
    const title = await this.aniwatchScraper.getTitle();

    const progressLogger = this.animeProgressLoggerFactory.create({
      animeName: title,
      episodesCount: episodes.length,
      format: format,
    });

    progressLogger.onStart();

    if (format === "movie") {
      await this.downloadMovie(episodes[0], basePath);
    } else {
      await this.downloadSeries(episodes, basePath);
    }

    await this.aniwatchScraper.closeBrowser();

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
