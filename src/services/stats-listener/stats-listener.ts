import { inject } from "inversify";
import { AnimeService } from "../anime-service/anime-service";
import { EpisodeService } from "../episode-service/episode-service";

export class StatsListener {
  constructor(
    @inject(AnimeService) private animeService: AnimeService,
    @inject(EpisodeService) private episodeService: EpisodeService,
  ) {}

  public setupListeners(): void {}
}
