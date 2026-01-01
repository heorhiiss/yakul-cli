export default function parseArguments(args: string[]) {
  const resultOptions: Record<string, string> = {};
  const resultArguments: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const argument = args[i];

    if (argument.startsWith("-")) {
      const value = args[i + 1];

      resultOptions[argument] = value;

      i++;
    } else {
      resultArguments.push(argument);
    }
  }

  return { options: resultOptions, arguments: resultArguments };
}
