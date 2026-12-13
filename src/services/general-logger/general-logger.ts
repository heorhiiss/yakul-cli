import { container } from "../../container";
import { BaseLogger } from "../base-logger/base-logger";

export class GeneralLogger extends BaseLogger {
  logGreeting(): void {
    this.logEmptyLine();

    this.log(this.colorize("  YAKUL CLI", this.COLORS.CYAN + this.COLORS.BRIGHT));
    this.log(this.colorize("  ----------------------------------------", this.COLORS.GRAY));
  }
}

container.bind(GeneralLogger).toSelf().inSingletonScope();
