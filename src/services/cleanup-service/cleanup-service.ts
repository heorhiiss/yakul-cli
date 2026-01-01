import fs from "fs-extra";
import { inject } from "inversify";
import { Config } from "../../config";
import { container } from "../../container";
import { ShutdownManager } from "../../core/shutdown-manager/shutdown-manager";

export class CleanupService {
  constructor(
    @inject(Config) private config: Config,
    @inject(ShutdownManager) private shutdownManager: ShutdownManager
  ) {
    this.shutdownManager.registerShutdownCallback(this.cleanupAllTempFiles.bind(this));
  }

  async cleanupAllTempFiles() {
    await this.cleanupDirectory(this.config.tempSegmentsDir);
  }

  async cleanupDirectory(path: string) {
    const tempDirectoryExists = await fs.pathExists(path);

    if (!tempDirectoryExists) return;

    await fs.remove(path);
  }
}

container.bind(CleanupService).toSelf().inSingletonScope();
