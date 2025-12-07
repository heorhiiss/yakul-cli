import { injectable } from "inversify";
import { container } from "../../container";

@injectable()
export class ShutdownManager {
  private shutdownCallbacks: Array<() => Promise<void>> = [];

  registerShutdownCallback(hook: () => Promise<void>) {
    this.shutdownCallbacks.push(hook);
  }

  async shutdown(error: number = 0) {
    await this.executeShutdownCallbacks();

    process.exit(error);
  }

  async executeShutdownCallbacks() {
    for (const hook of this.shutdownCallbacks) {
      await hook();
    }
  }
}

container.bind(ShutdownManager).toSelf().inSingletonScope();
