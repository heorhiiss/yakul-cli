import { container } from "../../container";
import { capitalizeFirstLetter } from "../../shared/utils/capitalize-first-letter";
import { formatQuality } from "../../shared/utils/format-quality";
import { formatSize } from "../../shared/utils/format-size";
import { formatSpeedPerSecond } from "../../shared/utils/format-speed-per-second copy";
import { formatStatus } from "../../shared/utils/format-status";
import { formatTime } from "../../shared/utils/format-time";
import { BaseLogger } from "../base-logger/base-logger";
import {
  DownloadStartData,
  DownloadFinishData,
  DownloadProgressData,
  DownloadProgressEpisodeData,
} from "./download-progress-logger.types";

export class DownloadProgressLogger extends BaseLogger {
  private progressLinesCount: number = 0;

  constructor(private readonly loggerType: "tv" | "movie") {
    super();
  }

  logDownloadStartDetails(data: DownloadStartData): void {
    this.logSectionHeader("DETAILS");

    this.logDataLine("Anime", data.title);
    this.logDataLine("Output", data.outputPath);
  }

  logDownloadFinishSummary(data: DownloadFinishData): void {
    this.logSectionHeader("SUMMARY");

    if (this.loggerType === "movie") {
      const statusMessasge = data.status === "SUCCESS" ? "DOWNLOAD FINISHED" : "INTERRUPTED";

      this.logDataLine(
        "Status",
        this.colorize(statusMessasge, data.status === "SUCCESS" ? this.COLORS.GREEN : this.COLORS.RED),
      );

      this.logDataLine("File Size", formatSize(data.totalSize));
      this.logDataLine("Avg. Speed", formatSpeedPerSecond(data.averageSpeed));
      this.logDataLine("Total Time", formatTime(data.elapsedTime));
    } else {
      const isPerfect = data.downloadedEpisodes === data.totalEpisodes;
      const countColor = isPerfect ? this.COLORS.GREEN : this.COLORS.RED;

      this.logDataLine("Status", this.colorize(isPerfect ? "DOWNLOAD FINISHED" : "FINISHED WITH ERRORS", countColor));

      this.logDataLine(
        "Downloaded",
        this.colorize(
          `${data.downloadedEpisodes} / ${data.totalEpisodes} Episodes (${formatSize(data.totalSize)})`,
          countColor,
        ),
      );

      this.logDataLine("Avg. Speed", formatSpeedPerSecond(data.averageSpeed));
      this.logDataLine("Total Time", formatTime(data.elapsedTime));
    }
  }

  logDownloadProgressUpdate(data: DownloadProgressData): void {
    // Clear previous progress lines if they exist
    this.clearPreviousProgress();

    // Track lines for this progress update
    let linesCount = 0;

    this.logSectionHeader("PROGRESS");
    linesCount += 2; // Empty line + header line

    if (this.loggerType === "movie") {
      this.logDataLine("Status", this.colorize(formatStatus(data.inProgressEpisodeStats.status), this.COLORS.YELLOW));
      this.logDataLine("Percent", this.colorize(`${data.inProgressEpisodeStats.progressPercent}%`, this.COLORS.GREEN));
      this.logDataLine("Speed", formatSpeedPerSecond(data.inProgressEpisodeStats.downloadSpeed));
      this.logDataLine("Elapsed", formatTime(data.overallStats.elapsedTime));
      this.logDataLine("Remaining", formatTime(data.overallStats.remainingTime));
      linesCount += 5; // 5 data lines
    } else {
      this.logDataLine("Downloaded", `${data.overallStats.downloadedEpisodes} / ${data.overallStats.totalEpisodes}`);
      this.logDataLine("Speed", formatSpeedPerSecond(data.inProgressEpisodeStats.downloadSpeed));
      this.logDataLine("Elapsed", formatTime(data.overallStats.elapsedTime));
      this.logDataLine("Remaining", formatTime(data.overallStats.remainingTime));
      linesCount += 4; // 4 data lines

      this.logEpisodeDownloadStatus({
        ...data.inProgressEpisodeStats,
        inProgressEpisodeNumber: data.overallStats.currentEpisode,
      });
      linesCount += 2; // Empty line + episode status line
    }

    // Save the line count for next update
    this.progressLinesCount = linesCount;
  }

  private formatDataLine(label: string, value: string): string {
    return `  ${label.trim().padEnd(13, " ")}: ${value}`;
  }

  private formatSectionHeader(title: string): string {
    return `  ${this.COLORS.BRIGHT}${title}${this.COLORS.RESET}`;
  }

  private logSectionHeader(title: string): void {
    this.logEmptyLine();

    this.log(this.formatSectionHeader(title));
  }

  private clearPreviousProgress(): void {
    if (this.progressLinesCount > 0) {
      // Move cursor up by the number of lines and clear each line
      for (let i = 0; i < this.progressLinesCount; i++) {
        process.stdout.write("\x1b[1A"); // Move cursor up one line
        process.stdout.write("\x1b[2K"); // Clear the entire line
      }
      process.stdout.write("\r"); // Move cursor to start of line
    }
  }

  private logDataLine(label: string, value: string | number): void {
    this.log(this.formatDataLine(label, String(value)));
  }

  private logEpisodeDownloadStatus(data: DownloadProgressEpisodeData & { inProgressEpisodeNumber: number }): void {
    this.logEmptyLine();
    this.log(
      `  ${this.COLORS.YELLOW}${capitalizeFirstLetter(formatStatus(data.status))}${this.COLORS.RESET} Episode ${1} (${this.colorize(data.progressPercent + "%", this.COLORS.GREEN)}, ${formatTime(data.remainingTime)} ETA)`,
    );
  }
}

container.bind(DownloadProgressLogger).toSelf().inSingletonScope();
