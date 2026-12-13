import { CLI_COLORS } from "../../shared/constants/general";

export abstract class BaseLogger {
  protected COLORS = CLI_COLORS;

  protected log(text: string): void {
    console.log(text);
  }

  protected logEmptyLine(): void {
    this.log("");
  }

  protected colorize(text: string, colorCode: string): string {
    return `${colorCode}${text}${CLI_COLORS.RESET}`;
  }
}
