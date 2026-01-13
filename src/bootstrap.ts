import { CommandRouter } from "./core/command-router/command-router";
import { container } from "./container";
import { GlobalErrorHandler } from "./core/global-error-handler/global-error-handler";
import { ShutdownManager } from "./core/shutdown-manager/shutdown-manager";

export class Bootstrap {
  static async initialize(...args: string[]): Promise<void> {
    const shutdownManager = container.get(ShutdownManager);
    const commandRouter = container.get(CommandRouter);
    const globalErrorHandler = container.get(GlobalErrorHandler);

    const exitCode = await globalErrorHandler.wrap(async () => {
      // For now there is only one command, despite at the beginning I planned to have multiple commands.
      // So for now we will hardcode the command name as "download", without getting rid of commands logic.
      const commandName = "download";
      const commandArguments = args;

      await commandRouter.execute(commandName, commandArguments);
    });

    await shutdownManager.shutdown(exitCode).catch(() => {});
  }
}
