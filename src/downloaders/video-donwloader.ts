import path from "path";
import fs from "fs-extra";
import ffmpeg from "fluent-ffmpeg";
import { fetchM3u8File } from "../fetchers/fetch-m3u8-file";
import { Parser } from "m3u8-parser";
import { retryWrapper } from "../utils/retry-wrapper";
import os from "os";

const tempWinDir = os.tmpdir();

export class VideoDownloader {
  private BASE_DOWNLOAD_FOLDER = path.resolve(process.cwd(), process.argv[3]);
  private progress = 0;

  getProgress() {
    return this.progress;
  }

  async download(m3u8Url: string, filePath: string) {
    const fileName = path.basename(filePath);

    const tempFolderPath = path.join(this.BASE_DOWNLOAD_FOLDER, filePath);
    const tempFullPath = path.join(tempFolderPath, fileName);

    const resultPath = path.join(this.BASE_DOWNLOAD_FOLDER, filePath);

    await fs.ensureDir(tempFolderPath);

    // const resultFolderPath = path.join(this.BASE_DOWNLOAD_FOLDER, this.filePath.replace(fileName, ""));

    const playlistContent = await fetchM3u8File(m3u8Url);
    const parser = new Parser();

    parser.push(playlistContent);
    parser.end();

    const segments = parser.manifest.segments || [];

    const tempDir = path.join(tempWinDir, "yakul-cli", "temp_segments", btoa(m3u8Url).slice(0, 20));

    await fs.ensureDir(tempDir);

    const tsFiles: string[] = [];
    for (let i = 0; i < segments.length; i++) {
      const segUri = new URL(segments[i].uri, m3u8Url).href;
      const buf = await this.fetchSegment(segUri);

      const syncOffset = this.findTsSyncOffset(buf);
      const cleanBuf = syncOffset > 0 ? buf.slice(syncOffset) : buf;

      const tsPath = path.join(tempDir, `segment_${i}.ts`);
      await fs.writeFile(tsPath, cleanBuf);
      tsFiles.push(tsPath);

      this.progress = Math.round(((i + 1) / segments.length) * 100);
    }

    const fullTsPath = path.join(tempDir, "full.ts");
    await fs.writeFile(fullTsPath, Buffer.alloc(0));
    for (const ts of tsFiles) {
      const chunk = await fs.readFile(ts);
      await fs.appendFile(fullTsPath, chunk);
    }

    const runFfmpeg = (input: string, opts: { copyAudio: boolean; reencodeVideo?: boolean }) =>
      new Promise<void>((resolve, reject) => {
        const command = ffmpeg(input).inputOptions(["-fflags", "+genpts"]);
        if (opts.reencodeVideo) {
          command.outputOptions(["-c:v", "libx264", "-preset", "fast", "-crf", "23", "-r", "30"]);
        } else {
          command.outputOptions(["-c:v", "copy"]);
        }

        if (opts.copyAudio) {
          command.outputOptions(["-c:a", "copy", "-bsf:a", "aac_adtstoasc"]);
        } else {
          command.outputOptions(["-c:a", "aac", "-b:a", "128k"]);
        }

        fs.ensureDir(tempFolderPath);

        command
          .outputOptions(["-movflags", "faststart", "-avoid_negative_ts", "make_zero"])
          .on("end", () => resolve())
          .on("error", (err: Error) => reject(err))
          .save(tempFullPath); // HERE
      });

    try {
      await runFfmpeg(fullTsPath, { copyAudio: true, reencodeVideo: false });
    } catch (err1) {
      try {
        await runFfmpeg(fullTsPath, { copyAudio: false, reencodeVideo: false });
      } catch (err2) {
        await runFfmpeg(fullTsPath, { copyAudio: false, reencodeVideo: true });
      }
    }

    try {
      for (const f of tsFiles) fs.unlinkSync(f);
      fs.unlinkSync(fullTsPath);
      await fs.rmdir(tempDir);
    } catch (e) {}

    // await fs.copy(tempFolderPath, resultFolderPath, { overwrite: true }).catch(() => fs.remove(tempFolderPath));
    // await fs.remove(tempFolderPath);
  }

  private async fetchSegment(url: string) {
    return retryWrapper(async () => {
      const response = await fetchM3u8File(url);
      return Buffer.from(response);
    });
  }

  private findTsSyncOffset(buf: Buffer): number {
    const maxScan = Math.min(4096, buf.length);
    for (let i = 0; i < maxScan; i++) {
      if (buf[i] === 0x47) {
        if (i + 188 < buf.length && buf[i + 188] === 0x47) return i;
        return i;
      }
    }
    return 0;
  }
}
