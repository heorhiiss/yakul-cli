export abstract class BaseCommand {
  abstract greetUser(): void;
  abstract execute(args: string[]): Promise<void>;
  abstract validateArguments(args: string[]): void;

  abstract name: string;
  abstract usage: string;
  abstract description: string;

  async run(args: string[]) {
    this.validateArguments(args);

    this.greetUser();

    await this.execute(args);
  }
}
