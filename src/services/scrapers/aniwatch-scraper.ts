import { injectable } from "inversify";
import { EpisodeData } from "../../core/types";
import { Scraper } from "./scraper";
import { parseAniwatchUrl } from "../../utils/parse-aniwatch-url";
import { container } from "../../container";
import { retryWrapper } from "../../utils/retry-wrapper";

@injectable()
export class AniwatchScraper extends Scraper {
  constructor() {
    super();
  }

  async openAnimePage(id: string): Promise<void> {
    const url = `https://aniwatchtv.to/watch/${id}`;

    await retryWrapper(() => this.open(url));
    await this.page!.$("film-name").then((el) => el?.evaluate((el) => el.textContent)!);
  }

  async getCurrentAnimeId() {
    return parseAniwatchUrl(this.getCurrentUrl()!).animeId;
  }

  async curretEpisodeId() {
    return parseAniwatchUrl(this.getCurrentUrl()!).episode;
  }

  async getTitle() {
    if (!this.page) {
      throw new Error("Page is not opened");
    }

    const title = await this.page!.$(".film-name").then((el) => el?.evaluate((el) => el.textContent)!);

    return title.trim();
  }

  async getEpisodesList(): Promise<EpisodeData[]> {
    const episodeElements = await this.page!.$$(".ssl-item.ep-item");

    const episodes: EpisodeData[] = [];

    for (let i = 0; i < episodeElements.length; i++) {
      const episodeElement = episodeElements[i];

      const episodeLink = await episodeElement.evaluate((el) => el.getAttribute("href") || "");
      const episodeTitle = await episodeElement.evaluate((el) => el.getAttribute("title") || "");

      const id = episodeLink.split("?ep=")[1] || "";

      const title = (await this.getFormat()) === "tv" ? episodeTitle : await this.getTitle();

      episodes.push({ title, link: episodeLink, id, number: i + 1 });
    }

    return episodes;
  }

  async getFormat() {
    if (!this.page) {
      throw new Error("Page is not opened");
    }

    const content = await this.page.content();

    return content.includes('<span class="item">TV</span>') ? "tv" : "movie";
  }

  async getEpisodeSources(id: string) {
    const data = new Promise<{ masterPlaylistUrl: string; subtitleUrls: string[] }>(async (resolve) => {
      const subtitles: string[] = [];

      this.page!.on("request", async (request) => {
        const url = request.url();

        if (url.includes("master.m3u8")) {
          resolve({ masterPlaylistUrl: url, subtitleUrls: subtitles });
        }

        if (url.includes(".vtt") && !url.includes("sprite")) {
          subtitles.push(url);
        }
      });

      new Promise((resolve) => setTimeout(resolve, 1000)); // Wait for listeners to set up, without this it can miss the request

      await this.moveToEpisode(id);
    });

    return data;
  }

  private async moveToEpisode(episodeId: string): Promise<void> {
    const episodeLink = `/watch/${await this.getCurrentAnimeId()}?ep=${episodeId}`;

    const episodeAnchor = await this.page!.$(`a[href*="${episodeLink}"]`);

    episodeAnchor?.click();
  }
}

container.bind(AniwatchScraper).toSelf().inSingletonScope();
