import { BaseCommand } from "../commands/base-command";
import { UnknownCommandError } from "./command-router.errors";
import { container } from "../../container";

export class CommandRouter {
  private commands = new Set<string>([]);

  registerCommand(name: string): void {
    this.commands.add(name);
  }

  isCommandExists(commandName: string): boolean {
    return this.commands.has(commandName);
  }

  async execute(commandName: string, args: string[]): Promise<void> {
    await this.loadCommands();

    if (!this.isCommandExists(commandName)) {
      throw new UnknownCommandError({ metadata: { commandName } });
    }

    const command = container.get(commandName) as BaseCommand;

    await command.run(args);
  }

  private async loadCommands(): Promise<void> {
    await import("../commands");
  }
}

container.bind(CommandRouter).toSelf().inSingletonScope();
