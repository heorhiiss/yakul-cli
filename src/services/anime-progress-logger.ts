import { container } from "../container";

interface LogInfo {
  format: string;
  animeName: string;
  episodesCount: number;
}

export class AnimeProgressLogger {
  constructor(private readonly logInfo: LogInfo) {}

  onStart() {
    if (this.logInfo.animeName === null || this.logInfo.episodesCount === null || this.logInfo.format === null) {
      throw new Error("Log info not bound");
    }

    if (this.logInfo.format === "tv") {
      console.log(`Downloading "${this.logInfo.animeName}" (${this.logInfo.episodesCount} episodes)\n`);
    } else {
      console.log(`Downloading "${this.logInfo.animeName}"\n`);
    }
  }

  onComplete() {
    if (this.logInfo.animeName === null || this.logInfo.episodesCount === null || this.logInfo.format === null) {
      throw new Error("Log info not bound");
    }

    if (this.logInfo.format === "tv") {
      console.log(`\nFinished downloading "${this.logInfo.animeName}" (${this.logInfo.episodesCount} episodes)\n`);
    } else {
      console.log(`\nFinished downloading "${this.logInfo.animeName}"\n`);
    }
  }
}

export class AnimeProgressLoggerFactory {
  create(logInfo: LogInfo) {
    return new AnimeProgressLogger(logInfo);
  }
}

container.bind(AnimeProgressLoggerFactory).toSelf().inSingletonScope();
container.bind(AnimeProgressLogger).toSelf().inTransientScope();
