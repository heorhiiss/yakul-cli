import { Browser, EventsWithWildcard, Handler, Page, PageEvents } from "puppeteer-core";
import puppeteer from "puppeteer-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";
import { container } from "../container";
import { ShutdownManager } from "../core/shutdown-manager/shutdown-manager";
import { ScraperPageNotFoundError, PageNotOpenedError, ScraperElementNotFoundError } from "./scrapers.errors";
import { parseAniwatchUrl } from "../shared/utils/parse-aniwatch-url";

puppeteer.use(StealthPlugin());

class BrowserSession {
  private browser: Browser | null = null;
  private page: Page | null = null;
  private currentUrl: string | null = null;

  getCurrentUrl(): string | null {
    return this.currentUrl;
  }

  isActive(): boolean {
    return !!this.browser && !!this.page;
  }

  getPage(): Page {
    if (!this.page) {
      throw new PageNotOpenedError();
    }

    return this.page;
  }

  async getPageElement(selector: string) {
    return this.getPage().$(selector);
  }

  async getPageElements(selector: string) {
    return this.getPage().$$(selector);
  }

  async getPageContent(): Promise<string> {
    return this.getPage().content();
  }

  async registerListener<Key extends string>(type: Key, handler: Handler<EventsWithWildcard<PageEvents>[Key]>) {
    this.getPage().on(type, handler);
  }

  async removeListener<Key extends keyof PageEvents>(
    type: Key,
    handler?: Handler<EventsWithWildcard<PageEvents>[Key]>
  ) {
    if (handler) this.getPage().off(type, handler);
    else this.getPage().removeAllListeners(type);
  }

  async navigate(url: string): Promise<void> {
    this.browser = this.browser ?? (await this.launchBrowser());
    this.page = this.page ?? (await this.browser.newPage());

    this.currentUrl = url;
    await this.page.goto(url, { waitUntil: "domcontentloaded" });

    if ((await this.getPageContent()).includes("404 Error")) {
      throw new ScraperPageNotFoundError();
    }
  }

  async close(): Promise<void> {
    this.page?.removeAllListeners();

    await this.page?.close();
    await this.browser?.close();

    this.page = null;
    this.browser = null;
    this.currentUrl = null;
  }

  protected launchBrowser() {
    return puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--incognito", "--disable-setuid-sandbox"],
    });
  }
}

export abstract class BaseScraper {
  protected readonly session: BrowserSession = new BrowserSession();

  constructor() {
    container.get(ShutdownManager).registerShutdownCallback(this.session.close.bind(this.session));
  }

  abstract navigateToAnime(id: string): Promise<void>;

  closeBrowser() {
    return this.session.close();
  }

  protected getCurrentAnimeId() {
    return parseAniwatchUrl(this.getCurrentUrl()!).animeId;
  }

  protected getCurrentEpisodeId() {
    return parseAniwatchUrl(this.getCurrentUrl()!).episode;
  }

  protected getCurrentUrl() {
    return this.session.getCurrentUrl();
  }

  protected getPage(): Page {
    return this.session.getPage();
  }

  protected async getPageContent(): Promise<string> {
    return this.session.getPageContent();
  }

  protected async registerListener<Key extends string>(
    type: Key,
    handler: Handler<EventsWithWildcard<PageEvents>[Key]>
  ) {
    return this.session.registerListener(type, handler);
  }

  protected async removeListener<Key extends keyof PageEvents>(
    type: Key,
    handler?: Handler<EventsWithWildcard<PageEvents>[Key]>
  ) {
    return this.session.removeListener(type, handler);
  }

  protected async getPageElement(selector: string) {
    return this.session.getPageElement(selector);
  }

  protected async getPageElements(selector: string) {
    return this.session.getPageElements(selector);
  }

  protected async navigate(url: string) {
    return this.session.navigate(url);
  }

  protected async getElementText(selector: string): Promise<string> {
    const el = await this.getPageElement(selector);

    if (!el) throw new ScraperElementNotFoundError();

    return el.evaluate((el) => el.textContent?.trim() ?? "");
  }
}
