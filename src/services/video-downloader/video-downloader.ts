import path from "path";
import fs from "fs-extra";
import ffmpeg from "fluent-ffmpeg";
import { Parser } from "m3u8-parser";
import { retryWrapper } from "../../shared/utils/retry-wrapper";
import { PlaylistQuery } from "../../shared/queries/playlist-query/playlist-query";
import { container } from "../../container";
import { inject } from "inversify";
import { Config } from "../../config";
import { VideoDownloadError } from "./video-downloader.errors";
import { CleanupService } from "../cleanup-service/cleanup-service";
import { DownloadConfirmationError } from "../../shared/errors/errors";

interface VideoDownloaderOptions {
  outputPath: string;
  playlistFileUrl: string;
  onDowloadProgress: (progressObject: { percents: number; bytes: number }) => void;
  onDownloadCompleted: () => void;
  onFormattingCompleted: () => void;
}

class Ffmpeg {
  static mux(options: { copyAudio: boolean; inputPath: string; outputPath: string }): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const command = ffmpeg(options.inputPath).inputOptions(["-fflags", "+genpts"]);

      command.outputOptions(["-c:v", "copy"]);

      if (options.copyAudio) {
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
  }

  static probe(filePath: string) {
    return new Promise<ffmpeg.FfprobeData>((resolve, reject) => {
      ffmpeg.ffprobe(filePath, (err, metadata) => {
        if (err) {
          return reject(err);
        }

        resolve(metadata);
      });
    });
  }
}

export class VideoDownloader {
  progress = 0;
  downloadedBytes = 0;
  tempFullFileName = "full.ts";

  constructor(
    @inject(Config) private config: Config,
    @inject(CleanupService) private cleanupService: CleanupService,
  ) {}

  async download(options: VideoDownloaderOptions) {
    const tempDir = path.join(this.config.tempSegmentsDir, btoa(options.outputPath));
    const fullTsPath = path.join(tempDir, this.tempFullFileName);

    try {
      const playlistContent = await this.fetchPlaylistContent(options.playlistFileUrl);
      const parser = new Parser();

      parser.push(playlistContent);
      parser.end();

      const segments = parser.manifest.segments ?? [];

      await fs.ensureDir(tempDir);

      const tsFiles = await this.downloadSegments({
        segments,
        tempDir,
        playlistUrl: options.playlistFileUrl,
        onProgress: options.onDowloadProgress,
      });

      options.onDownloadCompleted();

      await this.concatTsFiles(tsFiles, fullTsPath);

      await this.muxVideo(fullTsPath, options.outputPath);

      await this.confirmDownload(options.outputPath);

      options.onFormattingCompleted();
    } catch (e) {
      throw new VideoDownloadError({ original: e });
    } finally {
      await this.cleanupService.cleanupDirectory(tempDir);
    }
  }

  private async fetchPlaylistContent(playlistFileUrl: string) {
    return retryWrapper(() => PlaylistQuery.fetch({ url: playlistFileUrl }));
  }

  private async muxVideo(inputPath: string, outputPath: string): Promise<void> {
    try {
      await Ffmpeg.mux({ copyAudio: true, inputPath, outputPath });
    } catch {
      await Ffmpeg.mux({ copyAudio: false, inputPath, outputPath });
    }
  }

  private async downloadSegments({
    segments,
    playlistUrl,
    tempDir,
    onProgress,
  }: {
    segments: { uri: string }[];
    playlistUrl: string;
    tempDir: string;
    onProgress: (progressObject: { bytes: number; percents: number }) => void;
  }): Promise<string[]> {
    const tsFiles: string[] = [];

    for (let i = 0; i < segments.length; i++) {
      const segUri = new URL(segments[i].uri, playlistUrl).href;
      const buf = await this.fetchSegment(segUri);

      const syncOffset = this.findTsSyncOffset(buf);
      const cleanBuf = syncOffset > 0 ? buf.slice(syncOffset) : buf;

      const tsPath = path.join(tempDir, `segment_${i}.ts`);
      await fs.writeFile(tsPath, cleanBuf);

      tsFiles.push(tsPath);

      this.downloadedBytes += cleanBuf.length;

      const progress = Math.round(((i + 1) / segments.length) * 100);

      if (progress !== this.progress) {
        onProgress({ percents: progress, bytes: this.downloadedBytes });
        this.progress = progress;
      }
    }

    if (tsFiles.length !== segments.length) {
      throw new DownloadConfirmationError();
    }

    return tsFiles;
  }

  private async concatTsFiles(tsFiles: string[], outputPath: string): Promise<void> {
    await fs.writeFile(outputPath, Buffer.alloc(0));

    for (const ts of tsFiles) {
      const chunk = await fs.readFile(ts);
      await fs.appendFile(outputPath, chunk);
    }
  }

  private async fetchSegment(url: string) {
    return await retryWrapper(async () => {
      const response = await PlaylistQuery.fetch({ url, returnBuffer: true });
      return Buffer.from(response);
    });
  }

  private async confirmDownload(outputPath: string): Promise<void> {
    await this.fileCheck(outputPath);
    await this.durationCheck(outputPath);
  }

  private async fileCheck(outputPath: string): Promise<void> {
    const exists = await fs.pathExists(outputPath);

    if (!exists) {
      throw new DownloadConfirmationError();
    }

    const { size } = await fs.stat(outputPath);

    if (size === 0) {
      throw new DownloadConfirmationError();
    }

    if (size < 1024 * 500) {
      throw new DownloadConfirmationError();
    }
  }

  private async durationCheck(filePath: string): Promise<void> {
    const metadata = await Ffmpeg.probe(filePath);

    const duration = metadata.format?.duration ?? 0;

    if (duration < 20) {
      throw new DownloadConfirmationError();
    }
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
