import "reflect-metadata";

import { Command } from "../../../shared/decorators/command";
import { BaseCommand } from "../base-command";
import path from "path";
import { inject } from "inversify";
import { AnimeService } from "../../../services/anime-service/anime-service";
import { DownloadCommandValidator } from "./download-command.validator";
import { ParameterValidationError } from "../../../shared/errors/errors";
import { DownloadStatsService } from "../../../services/download-stats-service/download-stats-service";

@Command()
export class DownloadCommand extends BaseCommand {
  name = "download";
  usage = "yakul <animeAniwatchId> <downloadPath>";
  description = "Download anime episodes. Takes two arguments: animeAniwatchId and downloadPath.";

  constructor(@inject(AnimeService) private animeService: AnimeService) {
    super();
  }

  validateArguments(args: string[]) {
    const [animeAniwatchId, downloadPath] = args;

    if (!DownloadCommandValidator.validateAnimeId(animeAniwatchId)) {
      throw new ParameterValidationError({ message: "Invalid anime ID format." });
    }

    if (!DownloadCommandValidator.validatePath(downloadPath)) {
      throw new ParameterValidationError({ message: "Invalid download path." });
    }
  }

  async execute(args: string[]): Promise<void> {
    await this.animeService.download(args[0], path.resolve(args[1]));
  }

  greetUser() {
    console.log("");
    console.log("Welcome to Yakul CLI!");
  }
}
