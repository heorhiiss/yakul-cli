import { inject } from "inversify";
import { container } from "../container";
import { ShutdownManager } from "./shutdown-manager/shutdown-manager";

export class GlobalErrorHandler {
  constructor(@inject(ShutdownManager) private shutdownManager: ShutdownManager) {}

  async handle(error: Error): Promise<void> {
    if (error.message) {
      console.error(`${error.name}: ${error.message}`);
    } else {
      console.error(`Unknown error: something went wrong. Please try again or contact the developer.`);
    }
  }

  async wrap(fn: () => any): Promise<void> {
    try {
      await fn();
    } catch (error) {
      await this.handle(error as Error);
      await this.shutdownManager.shutdown(1);
    }
  }
}

container.bind(GlobalErrorHandler).toSelf().inSingletonScope();
