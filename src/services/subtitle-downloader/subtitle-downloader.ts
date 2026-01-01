import path from "path";
import fs from "fs-extra";
import { franc } from "franc";
import { SubtitlesQuery } from "../../shared/queries/subtitles-query/subtitles-query";
import { container } from "../../container";
import { SubtitleDownloadError } from "./subtitle-downloader.errors";

interface SubtitleDownloaderOptions {
  folderPath: string;
  title: string;
  urls: string[];
}

export class SubtitleDownloader {
  async download(options: SubtitleDownloaderOptions) {
    try {
      await fs.ensureDir(options.folderPath);

      for (const url of options.urls) {
        const subtitles = await SubtitlesQuery.fetch({ url });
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
