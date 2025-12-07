import cliProgress from "cli-progress";

// src/services/logger.ts
export enum LogLevel {
  ERROR = 0,
  WARN = 1,
  INFO = 2,
  DEBUG = 3,
}

interface EpisodeLogData {
  episodeTitle: string;
  episodeNumber: number;
}

interface DownloadFailedData extends EpisodeLogData {
  totalEpisodes: number;
}

interface AnimeLogData {
  animeTitle: string;
  totalEpisodes: number;
}

const format = (episodeNumber: number, title: string) =>
  `[E${formatEpisodeNumber(episodeNumber)}] ${title} → Downloading [{bar}] {percentage}% ETA: {eta}s`;

export class Logger {
  private progressBar = new cliProgress.SingleBar({}, cliProgress.Presets.shades_classic);

  constructor(private level: LogLevel = LogLevel.INFO) {}

  error(message: string, error?: Error): void {
    if (this.level >= LogLevel.ERROR) {
      console.error(`❌ [ERROR] ${message}`);
      if (error) {
        console.error(`   └─ ${error.message}`);
        if (error.stack && this.level >= LogLevel.DEBUG) {
          console.error(`   └─ Stack: ${error.stack}`);
        }
      }
    }
  }

  warn(message: string): void {
    if (this.level >= LogLevel.WARN) {
      console.warn(`⚠️  [WARN] ${message}`);
    }
  }

  info(message: string): void {
    if (this.level >= LogLevel.INFO) {
      console.log(`ℹ️  [INFO] ${message}`);
    }
  }

  success(message: string): void {
    console.log(`✅ [SUCCESS] ${message}`);
  }

  downloadStart({ episodeTitle, episodeNumber }: EpisodeLogData): void {
    console.log(`${episodeTitle} → Download started (Episode ${episodeNumber})!`);
  }

  episodeDownloadStart({ episodeTitle, episodeNumber }: EpisodeLogData): void {
    this.progressBar = new cliProgress.SingleBar(
      { format: format(episodeNumber, episodeTitle), clearOnComplete: true },
      cliProgress.Presets.shades_classic
    );

    this.progressBar.start(100, 0);
  }

  downloadComplete({ animeTitle, totalEpisodes }: AnimeLogData): void {
    console.log(`${animeTitle} → Download complete (${totalEpisodes} episodes)!`);
  }

  downloadFailed({ episodeTitle, episodeNumber, totalEpisodes }: DownloadFailedData): void {
    console.log(`${episodeTitle} → Download failed (${episodeNumber}/${totalEpisodes} episodes downloaded)!`);
  }

  episodeDownloadProgress(percent: number): void {
    this.progressBar.update(percent);
  }

  episodeDownloadComplete({ episodeTitle, episodeNumber }: EpisodeLogData): void {
    const message = `[E${formatEpisodeNumber(episodeNumber)}] ${episodeTitle} → Download complete`;

    this.progressBar.stop();

    console.log(message);
  }

  // Utility methods
  setLogLevel(level: LogLevel): void {
    this.level = level;
  }

  getLogLevel(): LogLevel {
    return this.level;
  }
}

function formatEpisodeNumber(num: number): string {
  return num < 10 ? `0${num}` : `${num}`;
}

// Singleton instance for global use
export const logger = new Logger();
