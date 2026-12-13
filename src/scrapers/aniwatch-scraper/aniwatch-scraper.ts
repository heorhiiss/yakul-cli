import { EpisodeData } from "../../shared/types/general";
import { BaseScraper } from "../base-scraper";
import { container } from "../../container";
import { ScraperDataExtractionError, ScraperNavigationError, ScraperPageNotFoundError } from "../scrapers.errors";
import { retryWithTimeout } from "../../shared/utils/retry-and-timeout-wrapper";
import { parseAniwatchUrl } from "../../shared/utils/parse-aniwatch-url";

export class AniwatchScraper extends BaseScraper {
  constructor() {
    super();
  }

  protected getCurrentAnimeId() {
    return parseAniwatchUrl(this.getCurrentUrl()!).animeId!;
  }

  protected getCurrentEpisodeId() {
    return parseAniwatchUrl(this.getCurrentUrl()!).episode?.toString()!;
  }

  async navigateToAnime(id: string): Promise<void> {
    const url = `https://aniwatch.co.at/watch/${id}`;

    await retryWithTimeout(
      async () => {
        await this.navigate(url);

        if ((await this.getPageContent()).includes("404 Error")) {
          throw new ScraperPageNotFoundError();
        }

        await this.getCurrentAnimeTitle();
      },
      {
        error: ScraperNavigationError,
        errorMessage: "error.message.navigation_failed",
      },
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
        errorMessage: "error.message.title_extraction_failed",
      },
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
          }),
        );

        return data;
      },
      { error: ScraperDataExtractionError, errorMessage: "error.message.episodes_list_extraction_failed" },
    );
  }

  async getCurrentAnimeEpisodeSources(episodeId: string) {
    return retryWithTimeout(
      async () => {
        const subtitles: string[] = [];

        return new Promise<{ masterPlaylistUrl: string; subtitleUrls: string[] }>(async (resolve, reject) => {
          const onRequest = (request: any) => {
            const url: string = request.url();

            if (url.endsWith(".vtt") && !url.includes("sprite")) {
              subtitles.push(url);
            }

            if (url.endsWith("master.m3u8")) {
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
        errorMessage: "error.message.sources_extraction_failed",
        timeoutMs: 25000,
      },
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
        errorMessage: "error.message.format_extraction_failed",
      },
    );
  }

  private async navigateToEpisode(episodeId: string): Promise<void> {
    // const episodeLink = `/watch/${this.getCurrentAnimeId()}?ep=${episodeId}`;

    // const episodeAnchor = await this.getPageElement(`a[href*="${episodeLink}"]`);

    await this.navigateToAnime(`${this.getCurrentAnimeId()}?ep=${episodeId}`);

    // episodeAnchor.click();
  }
}

container.bind(AniwatchScraper).toSelf().inSingletonScope();
