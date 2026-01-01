import path from "path";
import os from "os";
import { container } from "./container";

export class Config {
  retriesLimit: number = 3;
  actionTimeout: number = 10000;
  tempDir: string = path.join(os.tmpdir(), "yakul-cli");
  tempSegmentsDir: string = path.join(os.tmpdir(), "yakul-cli", "temp_segments");
  logLevel: 1 | 2 = 2;

  setLogLevel(level: 1 | 2) {
    this.logLevel = level;
  }
}

container.bind(Config).toSelf().inSingletonScope();
