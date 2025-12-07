import { Browser, Page } from "puppeteer-core";
import puppeteer from "puppeteer-extra";
import StealthPlugin from "puppeteer-extra-plugin-stealth";
import { container } from "../../container";
import { ShutdownManager } from "../shutdown-manager/shutdown-manager";

puppeteer.use(StealthPlugin());

export abstract class Scraper {
  browser: Browser | null = null;
  page: Page | null = null;
  currentUrl: string | null = null;

  abstract openAnimePage(id: string): Promise<void>;

  constructor() {
    container.get(ShutdownManager).registerShutdownCallback(this.closeBrowser.bind(this));
  }

  async open(url: string) {
    this.browser = this.browser ?? (await this.launchBrowser());
    this.page = this.page ?? (await this.browser.newPage());

    this.currentUrl = url;

    await this.page.goto(url, { waitUntil: "domcontentloaded" });
  }

  async isOpen() {
    return this.browser !== null && this.page !== null;
  }

  async closeBrowser() {
    this.page!.removeAllListeners();

    if (this.page) {
      await this.page.close();
      this.page = null;
    }
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
    this.currentUrl = null;
  }

  getCurrentUrl() {
    return this.currentUrl;
  }

  protected launchBrowser() {
    return puppeteer.launch({
      headless: true,
      args: ["--no-sandbox", "--incognito", "--disable-setuid-sandbox"],
    });
  }
}
