import { container } from "../../container";
import { EpisodeDownloadStatistics } from "./episode-download-statistics";

export class EpisodeDownloadStatisticsFactory {
  create(episodeId: string): EpisodeDownloadStatistics {
    return new EpisodeDownloadStatistics(episodeId);
  }
}

container.bind(EpisodeDownloadStatisticsFactory).toSelf().inSingletonScope();
