import { inject } from "inversify";
import { Config } from "../../config";
import { container } from "../../container";
import { CustomError } from "../../shared/errors/errors";
import { TranslationService } from "../../services/translation-service/translation-service";

export class GlobalErrorHandler {
  constructor(
    @inject(Config) private config: Config,
    @inject(TranslationService) private translationService: TranslationService
  ) {}

  async handle(error: Error): Promise<void> {
    console.log("\n");

    if (error.message) {
      console.error(`${error.name}: ${error.message}`);

      if (this.config.logLevel === 2) {
        let iteratedError: Error = error;

        while ("original" in iteratedError && iteratedError.original instanceof Error) {
          console.log("\n");
          console.error(iteratedError.original);
          iteratedError = iteratedError.original;
        }
      }
    } else {
      console.error(this.translationService.translate("error.UnknownError"));

      if (this.config.logLevel === 2) {
        console.error(error);
      }
    }
  }

  async wrap(fn: () => any): Promise<number> {
    try {
      await fn();
      return 0;
    } catch (error) {
      await this.handle(error as CustomError);
      return 1;
    }
  }
}

container.bind(GlobalErrorHandler).toSelf().inSingletonScope();
