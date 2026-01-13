import { inject } from "inversify";
import { container } from "../container";
import { DownloadStatsService } from "./download-stats-service/download-stats-service";

function updateLine(text: string) {
  process.stdout.clearLine(0);
  process.stdout.cursorTo(0);
  process.stdout.write(text);
}

export type EpisodeLogData = EpisodeScrapingData | EpisodeDownloadingData | EpisodeCompletedData | EpisodeErrorData;

export interface EpisodeScrapingData {
  status: "scraping";
  title: string;
}

export interface EpisodeDownloadingData {
  status: "downloading";
  title: string;
  quality: number;

  progressPercent: number;
  speedBytesPerSec: number;
  etaMs: number;
  elapsedMs: number;
}

export interface EpisodeCompletedData {
  status: "completed";
  title: string;
  elapsedMs?: number;
}

export interface EpisodeErrorData {
  status: "error";
  title: string;
  message?: string;
}

export interface AnimeStartData {
  title: string;
  quality: number;
  outputPath: string;
}

export interface SummaryData {
  totalEpisodes: number;
  downloadedEpisodes: number;
  elapsedTime: number;
  downloadedSize: number;
  totalSize: number;
  averageSpeed: number;
  status: "SUCCESS" | "ERROR";
}

export interface ProgressData {
  status: string;
  totalEpisodes: number;
  downloadedEpisodes: number;
  currentEpisode: number;
  totalSize: string;
  downloadedSize: string;
  currentSpeed: number;
  elapsedTime: number;
  remainingTime: number;

  episodeProgressPercent: number;
  episodeRemainingTime: number;
  episodeStatus: string;
}

const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  cyan: "\x1b[36m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  gray: "\x1b[90m",
};

export class DownloadProgressLogger {
  loggerType: "series" | "movie" = "series";

  setLoggerType(type: "series" | "movie") {
    this.loggerType = type;
  }

  logDownloadDetails(log: AnimeStartData): void {
    console.log(`\n  ${colors.bright}DETAILS${colors.reset}`);
    console.log(`  Anime      : ${log.title}`);
    console.log(`  Quality    : ${log.quality}`);
    console.log(`  Output     : ${log.outputPath}`);
  }

  logDownloadSummary(summary: SummaryData): void {
    if (this.loggerType === "movie") {
      console.log(`\n  ${colors.bright}SUMMARY${colors.reset}`);
      console.log(
        `  Status     : ${
          summary.status === "SUCCESS" ? colors.green + "DOWNLOAD FINISHED" : colors.red + "INTERRUPTED"
        }${colors.reset}`
      );
      console.log(`  File Size  : ${summary.totalSize}`);
      console.log(`  Avg. Speed : ${summary.averageSpeed}`);
      console.log(`  Total Time : ${summary.elapsedTime}`);
      console.log("");
    } else {
      console.log(`\n  ${colors.bright}SUMMARY${colors.reset}`);
      console.log(
        `  Status     : ${
          summary.status === "SUCCESS" ? colors.green + "DOWNLOAD FINISHED" : colors.red + "INTERRUPTED"
        }${colors.reset}`
      );
      console.log(
        `  Downloaded : ${summary.downloadedEpisodes} / ${summary.totalEpisodes} Episodes (${summary.totalSize})`
      );
      console.log(`  Avg. Speed : ${summary.averageSpeed}`); // Added here
      console.log(`  Total Time : ${summary.elapsedTime}`);
      console.log("");
    }
  }

  logDownloadProgress(data: ProgressData): void {
    if (this.loggerType === "movie") {
      console.log(`\n  ${colors.bright}PROGRESS${colors.reset}`);
      console.log(`  Status     : ${colors.yellow}${data.status}${colors.reset}`);
      console.log(`  Size       : ${data.downloadedSize} / ${data.totalSize}`);
      console.log(`  Percent    : ${colors.green}${data.episodeProgressPercent}%${colors.reset}`);
      console.log(`  Speed      : ${data.currentSpeed}`);
      console.log(`  Elapsed    : ${data.elapsedTime}`);
      console.log(`  Remaining  : ${data.episodeRemainingTime}`);
    } else {
      console.log(`\n  ${colors.bright}PROGRESS${colors.reset}`);
      console.log(
        `  Downloaded : ${data.downloadedEpisodes} / ${data.totalEpisodes} (${data.downloadedSize} / ${data.totalSize})`
      );
      console.log(`  Speed      : ${data.currentSpeed}`);
      console.log(`  Elapsed    : ${data.elapsedTime}`);
      console.log(`  Remaining  : ${data.episodeRemainingTime}`);
      console.log(
        `\n  ${colors.yellow}${data.episodeStatus}${colors.reset} Episode ${data.currentEpisode} (${colors.green}${data.episodeProgressPercent}%${colors.reset}, ${data.episodeRemainingTime} ETA)`
      );
    }
  }

  private static formatSpeed(bytesPerSec: number): string {
    return `${(bytesPerSec / 1024 / 1024).toFixed(1)} MB/s`;
  }

  private static formatTime(ms: number): string {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60)
      .toString()
      .padStart(2, "0");
    const seconds = (totalSeconds % 60).toString().padStart(2, "0");

    return `${minutes}:${seconds}`;
  }
}

// container.bind(DownloadProgressLoggerFactory).toSelf().inSingletonScope();
// container.bind(AnimeProgressLogger).toSelf().inTransientScope();

// FOR MOVIE LOGGING
// const colors = {
//   reset: "\x1b[0m",
//   bright: "\x1b[1m",
//   cyan: "\x1b[36m",
//   green: "\x1b[32m",
//   yellow: "\x1b[33m",
//   red: "\x1b[31m",
//   gray: "\x1b[90m"
// };

// interface YakulMovieState {
//   title: string;
//   quality: string;
//   outputPath: string;
//   status: string;      // "Downloading", "Scraping", etc.
//   currentSize: string; // "576 MB"
//   totalSize: string;   // "2.40 GB"
//   percent: number;     // 24
//   speed: string;
//   elapsed: string;
//   remaining: string;
//   avgSpeed: string;
//   sessionTime: string;
// }

// const renderYakulMovie = (state: YakulMovieState): void => {
//   // --- 1. HEADER ---
//   console.log(`\n${colors.cyan}${colors.bright}  YAKUL CLI ${colors.reset}${colors.gray}- Your Anime Download Companion${colors.reset}`);
//   console.log(`${colors.gray}  -------------------------------------------${colors.reset}`);

//   // --- 2. DETAILS ---
//   console.log(`\n  ${colors.bright}DETAILS${colors.reset}`);
//   console.log(`  Movie      : ${state.title}`);
//   console.log(`  Quality    : ${state.quality}`);
//   console.log(`  Output     : ${state.outputPath}`);

//   // --- 3. PROGRESS (Purely Vertical List) ---
//   console.log(`\n  ${colors.bright}PROGRESS${colors.reset}`);
//   console.log(`  Status     : ${colors.yellow}${state.status}${colors.reset}`);
//   console.log(`  Size       : ${state.currentSize} / ${state.totalSize}`);
//   console.log(`  Percent    : ${colors.green}${state.percent}%${colors.reset}`);
//   console.log(`  Speed      : ${state.speed}`);
//   console.log(`  Elapsed    : ${state.elapsed}`);
//   console.log(`  Remaining  : ${state.remaining}`);

//   // --- 4. SUMMARY ---
//   // In movies, we assume success if we reach the end of the script
//   const isFinished = state.percent === 100;

//   console.log(`\n  ${colors.bright}SUMMARY${colors.reset}`);
//   console.log(`  Status     : ${isFinished ? colors.green + "DOWNLOAD FINISHED" : colors.red + "INTERRUPTED"}${colors.reset}`);
//   console.log(`  File Size  : ${state.totalSize}`);
//   console.log(`  Avg. Speed : ${state.avgSpeed}`);
//   console.log(`  Total Time : ${state.sessionTime}`);
//   console.log("");
// };

// // --- PREVIEW DATA ---
// const movieState: YakulMovieState = {
//   title: "Akira",
//   quality: "1080p",
//   outputPath: "D:\\anime\\movies",
//   status: "Downloading",
//   currentSize: "576 MB",
//   totalSize: "2.40 GB",
//   percent: 24,
//   speed: "4.2 MB/s",
//   avgSpeed: "3.8 MB/s",
//   elapsed: "02:10",
//   remaining: "08:45",
//   sessionTime: "00:10:55"
// };

// renderYakulMovie(movieState);

// FOR SERIES LOGGING
// const colors = {
//   reset: "\x1b[0m",
//   bright: "\x1b[1m",
//   cyan: "\x1b[36m",
//   green: "\x1b[32m",
//   yellow: "\x1b[33m",
//   red: "\x1b[31m",
//   gray: "\x1b[90m",
// };

// interface YakulState {
//   title: string;
//   quality: string;
//   outputPath: string;
//   totalEps: number;
//   currentEp: number;
//   downloadedCount: number;
//   currentSize: string;
//   totalSize: string;
//   speed: string; // Live speed
//   avgSpeed: string; // Final average speed
//   elapsed: string;
//   remaining: string;
//   status: string;
//   epPercent: number;
//   epEst: string;
//   sessionTime: string;
// }

// const renderYakulFinal = (state: YakulState): void => {
//   // --- 1. DETAILS ---
//   console.log(
//     `\n${colors.cyan}${colors.bright}  YAKUL CLI ${colors.reset}${colors.gray}- Your Anime Download Companion${colors.reset}`
//   );
//   console.log(`${colors.gray}  -------------------------------------------${colors.reset}`);

//   console.log(`\n  ${colors.bright}DETAILS${colors.reset}`);
//   console.log(`  Anime      : ${state.title}`);
//   console.log(`  Quality    : ${state.quality}`);
//   console.log(`  Output     : ${state.outputPath}`);

//   // --- 2. PROGRESS ---
//   console.log(`\n  ${colors.bright}PROGRESS${colors.reset}`);
//   console.log(
//     `  Downloaded : ${state.downloadedCount} / ${state.totalEps} (${state.currentSize} / ${state.totalSize})`
//   );
//   console.log(`  Speed      : ${state.speed}`);
//   console.log(`  Elapsed    : ${state.elapsed}`);
//   console.log(`  Remaining  : ${state.remaining}`);

//   // Task Line: Downloading Episode 50 (50%, 00:40 ETA)
//   console.log(
//     `\n  ${colors.yellow}${state.status}${colors.reset} Episode ${state.currentEp} (${colors.green}${state.epPercent}%${colors.reset}, ${state.epEst} ETA)`
//   );

//   // --- 3. SUMMARY ---
//   const isPerfect = state.downloadedCount === state.totalEps;
//   const countColor = isPerfect ? colors.green : colors.red;

//   console.log(`\n  ${colors.bright}SUMMARY${colors.reset}`);
//   console.log(
//     `  Status     : ${isPerfect ? colors.green + "DOWNLOAD FINISHED" : colors.red + "FINISHED WITH ERRORS"}${
//       colors.reset
//     }`
//   );
//   console.log(
//     `  Downloaded : ${countColor}${state.downloadedCount}${colors.reset} / ${state.totalEps} Episodes (${state.totalSize})`
//   );
//   console.log(`  Avg. Speed : ${state.avgSpeed}`); // Added here
//   console.log(`  Total Time : ${state.sessionTime}`);
//   console.log("");
// };

// // --- PREVIEW DATA ---
// const state: YakulState = {
//   title: "Naruto: Shippuden",
//   quality: "720p",
//   outputPath: "D:\\anime\\naruto-shippuden",
//   totalEps: 500,
//   currentEp: 50,
//   downloadedCount: 49,
//   currentSize: "1.24 GB",
//   totalSize: "12.45 GB",
//   speed: "1.4 MB/s",
//   avgSpeed: "1.2 MB/s",
//   elapsed: "05:12",
//   remaining: "45:20",
//   status: "Downloading",
//   epPercent: 50,
//   epEst: "00:40",
//   sessionTime: "00:50:32",
// };

// renderYakulFinal(state);
