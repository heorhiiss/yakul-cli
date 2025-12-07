import { CommandRouter } from "./cli/command-router";
import { container } from "./container";
import { GlobalErrorHandler } from "./services/global-error-handler";
import { Translator } from "./services/translator/translator";

export class Bootstrap {
  static initialize(...args: string[]): void {
    const globalErrorHandler = container.get(GlobalErrorHandler);

    globalErrorHandler.wrap(async () => {
      const commandName = args[0];
      const commandArguments = args.slice(1);

      const commandRouter = container.get(CommandRouter);

      await commandRouter.execute(commandName, commandArguments);
    });
  }
}
