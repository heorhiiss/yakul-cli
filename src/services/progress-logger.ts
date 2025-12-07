export abstract class ProgressLogger {
  abstract onStart(): void;

  abstract onComplete(): void;

  abstract onProgress(progress: number): void;
}
