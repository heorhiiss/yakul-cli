import { container } from "../../container";
import { DownloadProgressLogger } from "./download-progress-logger";

export class DownloadProgressLoggerFactory {
  create(loggerType: "tv" | "movie"): DownloadProgressLogger {
    return new DownloadProgressLogger(loggerType);
  }
}

container.bind(DownloadProgressLoggerFactory).toSelf().inSingletonScope();
