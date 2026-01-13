const colors = {
  reset: "\x1b[0m",
  bright: "\x1b[1m",
  cyan: "\x1b[36m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  gray: "\x1b[90m",
};

export class Logger {
  static logGreeting() {
    console.log(
      `\n${colors.cyan}${colors.bright}  YAKUL CLI ${colors.reset}${colors.gray}- Dowload anime from Aniwatch${colors.reset}`
    );
    console.log(`${colors.gray}  -------------------------------------------${colors.reset}`);
  }

  static logError(message: string) {}
}
