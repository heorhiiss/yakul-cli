import { CommandRouter } from "../../core/command-router/command-router";
import { container } from "../../container";

export function Command() {
  return function <T extends new (...args: any[]) => any>(constructor: T) {
    const targetClassInstance = new constructor();

    container.get(CommandRouter).registerCommand(targetClassInstance.name);
    container.bind(targetClassInstance.name).to(constructor);

    return constructor;
  };
}
