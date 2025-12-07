import "reflect-metadata";

import { Command } from "../core/decorators/command";
import { InputValidator } from "../validators/input-validators";
import { BaseCommand } from "../core/base-classes/base-command";
import path from "path";
import { inject } from "inversify";
import { AnimeService } from "../services/anime-service/anime-service";

@Command()
export class DownloadCommand extends BaseCommand {
  name = "download";
  aliases = ["dl"];
  description = "Download anime episodes. Takes two arguments: animeAniwatchId and downloadPath.";
  usage = "yakul download <animeAniwatchId> <downloadPath>";

  constructor(@inject(AnimeService) private animeService: AnimeService) {
    super();
  }

  async init(args: string[]) {
    this.validateArgs(args);

    this.greeting();

    await this.execute(args);
  }

  validateArgs(args: string[]) {
    const [animeAniwatchId, downloadPath] = args;

    if (!InputValidator.validateAnimeId(animeAniwatchId)) {
      throw new Error("Invalid anime ID format.");
    }

    if (!InputValidator.validatePath(downloadPath)) {
      throw new Error("Invalid download path.");
    }
  }

  async execute(args: string[]): Promise<void> {
    await this.animeService.download(args[0], path.resolve(args[1]));
  }

  greeting() {
    console.log("\nWelcome to Yakul CLI!\n");
  }
}
