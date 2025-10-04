import puppeteer from "puppeteer-extra";

import StealthPlugin from "puppeteer-extra-plugin-stealth";

interface MediaSources {
  masterM3u8FileUrl: string;
  subtitleUrls: string[];
}

puppeteer.use(StealthPlugin());

export async function retrieveSourcesFromPage(url: string): Promise<MediaSources> {
  const browser = await puppeteer.launch({
    headless: false,
    args: ["--no-sandbox", "--incognito", "--disable-setuid-sandbox"],
  });

  const page = await browser.newPage();

  await page.goto(url, { waitUntil: "domcontentloaded" });

  const { videoUrl, subtitlesUrl } = await new Promise<{ videoUrl: string; subtitlesUrl: string[] }>((resolve) => {
    const subtitles: string[] = [];

    page.on("request", async (request) => {
      const url = request.url();

      if (url.includes("master.m3u8")) {
        resolve({ videoUrl: url, subtitlesUrl: subtitles });
      }

      if (url.includes(".vtt") && !url.includes("sprite")) {
        subtitles.push(url);
      }
    });
  });

  page.removeAllListeners();

  await page.close();
  await browser.close();

  return { masterM3u8FileUrl: videoUrl, subtitleUrls: subtitlesUrl };
}
