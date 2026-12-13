import { container } from "../../container";

export class ShutdownManager {
  private shutdownCallbacks: Array<() => Promise<void> | void> = [];

  registerShutdownCallback(callback: () => Promise<void> | void) {
    this.shutdownCallbacks.push(callback);
  }

  async shutdown(status: number = 0) {
    await this.executeShutdownCallbacks();

    process.exit(status);
  }

  async executeShutdownCallbacks() {
    for (const callback of this.shutdownCallbacks) {
      await callback();
    }
  }
}

container.bind(ShutdownManager).toSelf().inSingletonScope();
