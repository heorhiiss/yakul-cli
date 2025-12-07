import path from "path";
import fs from "fs-extra";
import { franc } from "franc";
import { BaseDownloader } from "../../core/base-classes/base-downloader";
import { SubtitlesFetcher } from "../fetchers/subtitles-fetcher";
import { container } from "../../container";
import { SubtitleDownloadError } from "../../errors/custom-errors";

interface SubtitleDownloaderOptions {
  urls: string[];
  folderPath: string;
  title: string;
}

export class SubtitleDownloader extends BaseDownloader {
  constructor() {
    super();
  }

  async download(options: SubtitleDownloaderOptions) {
    try {
      await fs.ensureDir(options.folderPath);

      for (const url of options.urls) {
        const subtitles = await SubtitlesFetcher.fetch({ url });
        const lang = franc(subtitles);
        const filePath = path.join(options.folderPath, `${options.title}.${lang}.vtt`);
        await fs.writeFile(filePath, subtitles);
      }
    } catch (e) {
      throw new SubtitleDownloadError();
    }
  }
}

container.bind(SubtitleDownloader).toSelf().inSingletonScope();
