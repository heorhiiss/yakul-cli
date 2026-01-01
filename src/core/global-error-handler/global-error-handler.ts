export class GlobalErrorHandler {
  static async handle(error: Error): Promise<void> {
    console.log("\n");

    if (error.message) {
      console.error(`${error.name}: ${error.message}`);
    } else {
      console.error(`Unknown error: Something went wrong. Please try again later.`);
    }
  }

  static async wrap(fn: () => any): Promise<number> {
    try {
      await fn();
      return 0;
    } catch (error) {
      await this.handle(error as Error);
      return 1;
    }
  }
}
