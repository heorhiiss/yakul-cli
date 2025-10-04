import path from "path";
import fs from "fs-extra";
import { franc } from "franc";
import { fetchSubtitles } from "../fetchers/feftch-subtitle-file";

export class SubtitleDownloader {
  private BASE_DOWNLOAD_FOLDER = path.resolve(process.cwd(), process.argv[3]);
  private progress = 0;

  async download(urls: string[], folderPath: string) {
    const fullFolderPath = path.join(this.BASE_DOWNLOAD_FOLDER, folderPath);
    await fs.ensureDir(fullFolderPath);

    for (const url of urls) {
      const subtitles = await fetchSubtitles(url);
      const lang = franc(subtitles);
      const filePath = path.join(fullFolderPath, `${lang}.vtt`);
      await fs.writeFile(filePath, subtitles);
      this.progress = Math.round(((urls.indexOf(url) + 1) / urls.length) * 100);
    }
  }

  getProgress() {
    return this.progress;
  }
}
