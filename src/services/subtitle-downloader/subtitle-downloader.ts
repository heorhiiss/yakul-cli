import path from "path";
import fs from "fs-extra";
import { franc } from "franc";
import { SubtitlesQuery } from "../../shared/queries/subtitles-query/subtitles-query";
import { container } from "../../container";
import { SubtitleDownloadError } from "./subtitle-downloader.errors";
import { retryWrapper } from "../../shared/utils/retry-wrapper";
import { DownloadConfirmationError } from "../../shared/errors/errors";

interface SubtitleDownloaderOptions {
  folderPath: string;
  title: string;
  urls: string[];
}

export class SubtitleDownloader {
  async download(options: SubtitleDownloaderOptions) {
    await retryWrapper(
      async () => {
        await fs.ensureDir(options.folderPath);

        for (const url of options.urls) {
          const subtitles = await SubtitlesQuery.fetch({ url });

          const lang = franc(subtitles);
          const filePath = path.join(options.folderPath, `${options.title}.${lang}.vtt`);
          await fs.writeFile(filePath, subtitles);

          await this.confirmDownload(filePath);
        }
      },
      { error: SubtitleDownloadError },
    );
  }

  private async confirmDownload(outputPath: string): Promise<void> {
    const exists = await fs.pathExists(outputPath);

    if (!exists) {
      throw new DownloadConfirmationError();
    }

    const { size } = await fs.stat(outputPath);

    if (size === 1024) {
      throw new DownloadConfirmationError();
    }
  }
}

container.bind(SubtitleDownloader).toSelf().inSingletonScope();
