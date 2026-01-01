import { EpisodeData } from "../../shared/types";
import { BaseScraper } from "../base-scraper";
import { container } from "../../container";
import { retryWrapper } from "../../shared/utils/retry-wrapper";
import { ScraperDataExtractionError, ScraperNavigationError } from "../scrapers.errors";
import { retryWithTimeout } from "../../shared/utils/retry-and-timeout-wrapper";

export class AniwatchScraper extends BaseScraper {
  constructor() {
    super();
  }

  async navigateToAnime(id: string): Promise<void> {
    const url = `https://aniwatchtv.to/watch/${id}`;

    await retryWithTimeout(
      async () => {
        await retryWrapper(() => this.navigate(url));

        await this.getCurrentAnimeTitle();
      },
      {
        error: ScraperNavigationError,
      }
    );
  }

  async getCurrentAnimeTitle() {
    return retryWithTimeout(
      async () => {
        const title = await this.getElementText(".film-name");

        return title.trim();
      },
      {
        error: ScraperDataExtractionError,
      }
    );
  }

  async getCurrentAnimeEpisodesList(): Promise<EpisodeData[]> {
    return retryWithTimeout(
      async () => {
        const format = await this.getCurrentAnimeFormat();
        const animeTitle = format === "movie" ? await this.getCurrentAnimeTitle() : null;

        const episodeElements = await this.getPageElements(".ssl-item.ep-item");

        const data = await Promise.all(
          episodeElements.map(async (el, index) => {
            const link = await el.evaluate((el) => el.getAttribute("href") ?? "");
            const titleAttr = await el.evaluate((el) => el.getAttribute("title") ?? "");

            const id = link.split("?ep=")[1] ?? "";

            return {
              id,
              link,
              number: index + 1,
              title: format === "tv" ? titleAttr : animeTitle!,
            };
          })
        );

        return data;
      },
      { error: ScraperDataExtractionError }
    );
  }

  async getCurrentAnimeEpisodeSources(episodeId: string) {
    return retryWithTimeout(
      async () => {
        const subtitles: string[] = [];

        return new Promise<{ masterPlaylistUrl: string; subtitleUrls: string[] }>(async (resolve, reject) => {
          const onRequest = (request: any) => {
            const url = request.url();

            if (url.includes(".vtt") && !url.includes("sprite")) {
              subtitles.push(url);
            }

            if (url.includes("master.m3u8")) {
              this.removeListener("request", onRequest);
              resolve({ masterPlaylistUrl: url, subtitleUrls: subtitles });
            }
          };

          this.registerListener("request", onRequest);

          try {
            await this.navigateToEpisode(episodeId);
          } catch (e) {
            this.removeListener("request", onRequest);
            reject(e);
          }
        });
      },
      {
        error: ScraperDataExtractionError,
      }
    );
  }

  async getCurrentAnimeFormat() {
    return retryWithTimeout(
      async () => {
        const content = await this.getPageContent();

        return content.includes('<span class="item">TV</span>') ? "tv" : "movie";
      },
      {
        error: ScraperDataExtractionError,
      }
    );
  }

  private async navigateToEpisode(episodeId: string): Promise<void> {
    await retryWithTimeout(
      async () => {
        const episodeLink = `/watch/${this.getCurrentAnimeId()}?ep=${episodeId}`;

        const episodeAnchor = await this.getPageElement(`a[href*="${episodeLink}"]`);

        episodeAnchor?.click();
      },
      {
        error: ScraperNavigationError,
      }
    );
  }
}

container.bind(AniwatchScraper).toSelf().inSingletonScope();
