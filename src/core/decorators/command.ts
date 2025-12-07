import { CommandRouter } from "../../cli/command-router";
import { container } from "../../container";

export function Command() {
  return function <T extends new (...args: any[]) => any>(constructor: T) {
    const targetClassInstance = new constructor();

    container.get(CommandRouter).register(targetClassInstance.name);
    container.bind(targetClassInstance.name).to(constructor);

    return constructor;
  };
}
