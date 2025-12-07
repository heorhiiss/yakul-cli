import path from "path";
import fs from "fs-extra";
import ffmpeg from "fluent-ffmpeg";
import { Parser } from "m3u8-parser";
import { retryWrapper } from "../../utils/retry-wrapper";
import os from "os";
import { BaseDownloader } from "../../core/base-classes/base-downloader";
import { PlaylistFetcher } from "../fetchers/playlist-fetcher";
import { container } from "../../container";
import { VideoDownloadError } from "../../errors/custom-errors";

interface VideoDownloaderOptions {
  playlistFileUrl: string;
  outputPath: string;
  onProgress: (progress: number) => void;
}

const tempWinDir = os.tmpdir();

export class VideoDownloader extends BaseDownloader {
  constructor() {
    super();
  }

  async download(options: VideoDownloaderOptions) {
    try {
      const playlistContent = await PlaylistFetcher.fetch({ url: options.playlistFileUrl });
      const parser = new Parser();

      parser.push(playlistContent);
      parser.end();

      const segments = parser.manifest.segments || [];

      const tempDir = path.join(tempWinDir, "yakul-cli", "temp_segments", btoa(options.outputPath));

      await fs.ensureDir(tempDir);

      const tsFiles: string[] = [];

      for (let i = 0; i < segments.length; i++) {
        const segUri = new URL(segments[i].uri, options.playlistFileUrl).href;
        const buf = await this.fetchSegment(segUri);

        const syncOffset = this.findTsSyncOffset(buf);
        const cleanBuf = syncOffset > 0 ? buf.slice(syncOffset) : buf;

        const tsPath = path.join(tempDir, `segment_${i}.ts`);
        await fs.writeFile(tsPath, cleanBuf);
        tsFiles.push(tsPath);

        const calculatedProgress = Math.round(((i + 1) / segments.length) * 100);

        if (calculatedProgress !== this.progress) {
          options.onProgress(calculatedProgress);
          this.progress = calculatedProgress;
        }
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

          command
            .outputOptions(["-movflags", "faststart", "-avoid_negative_ts", "make_zero"])
            .on("end", () => resolve())
            .on("error", (err: Error) => reject(err))
            .save(options.outputPath);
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
    } catch (e) {
      throw new VideoDownloadError();
    }
  }

  private async fetchSegment(url: string) {
    return retryWrapper(async () => {
      const response = await PlaylistFetcher.fetch({ url, returnBuffer: true });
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

container.bind(VideoDownloader).toSelf();
