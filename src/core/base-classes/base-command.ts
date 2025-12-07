export abstract class BaseCommand {
  abstract execute(args: string[]): Promise<void>;
  abstract validateArgs(args: string[]): void;
  abstract init(args: string[]): Promise<void>;
  abstract greeting(): void;

  abstract name: string;
  abstract aliases: string[];
  abstract description: string;
  abstract usage: string;
}
