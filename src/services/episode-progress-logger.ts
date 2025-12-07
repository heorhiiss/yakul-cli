import { injectable } from "inversify";
import { container } from "../container";
import { ProgressLogger } from "./progress-logger";
import cliProgress from "cli-progress";

const renderBar = (progress: number, width: number) => {
  const filledLength = Math.round(progress * width);
  const emptyLength = width - filledLength;
  const filled = "█".repeat(filledLength);
  const empty = "░".repeat(emptyLength);
  return filled + empty;
};

const format = (title: string) => {
  return (_: any, params: any) => {
    const percent = (Math.floor(params.progress * 100) + "%").padEnd(4, " ");

    const barWidth = Math.min(params.maxWidth || 40, 40);
    const bar = renderBar(params.progress, barWidth);

    return `${title} — ${percent} [${bar}] ETA: ${params.eta}s`;
  };
};

@injectable()
export class EpisodeProgressLogger extends ProgressLogger {
  private progressBar = new cliProgress.SingleBar({}, cliProgress.Presets.shades_classic);
  private startTime: number | null = null;

  constructor(private readonly episodeName: string) {
    super();
  }

  onStart() {
    this.progressBar = new cliProgress.SingleBar(
      { format: format(this.episodeName), clearOnComplete: true },
      cliProgress.Presets.shades_classic
    );

    this.startTime = Date.now();

    this.progressBar.start(100, 0);
  }

  onComplete() {
    this.progressBar.stop();

    const elapsedSeconds = this.startTime ? Math.floor((Date.now() - this.startTime) / 1000) : 0;

    console.log(`${this.episodeName} — 100% [████████████████████████████████████████] DONE: ${elapsedSeconds}s`);
  }

  onProgress(progress: number) {
    this.progressBar.update(progress);
  }
}

@injectable()
export class EpisodeProgressLoggerFactory {
  create(title: string) {
    return new EpisodeProgressLogger(title);
  }
}

container.bind(EpisodeProgressLoggerFactory).toSelf().inTransientScope();
container.bind(EpisodeProgressLogger).toSelf().inTransientScope();
