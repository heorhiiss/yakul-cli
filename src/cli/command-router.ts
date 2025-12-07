import { BaseCommand } from "../core/base-classes/base-command";
import { ErrorFactory, UnknownCommandError } from "../errors/custom-errors";
import path from "path";
import fs from "fs";
import { inject, injectable } from "inversify";
import { container } from "../container";

@injectable()
export class CommandRouter {
  constructor(@inject(ErrorFactory) private errorFactory: ErrorFactory) {}

  private commands = new Set<string>();

  register(name: string): void {
    this.commands.add(name);
  }

  async execute(commandName: string, args: string[]): Promise<void> {
    await this.loadCommands();

    if (!this.commandExists(commandName)) {
      throw this.errorFactory.throw(UnknownCommandError, { metadata: { commandName } });
    }

    const command = container.get(commandName) as BaseCommand;

    await command.init(args);
  }

  commandExists(commandName: string): boolean {
    return this.commands.has(commandName);
  }

  // Needed because commands use decorators for registration inside
  // At the same time, they are not imported anywhere, so we need to load them manually
  async loadCommands() {
    const commandsDir = path.resolve(__dirname, "../commands");
    const files = fs.readdirSync(commandsDir);

    for (const file of files) {
      if (file.endsWith(".js")) {
        await import(path.join(commandsDir, file));
      }
    }
  }
}

container.bind(CommandRouter).toSelf().inSingletonScope();
