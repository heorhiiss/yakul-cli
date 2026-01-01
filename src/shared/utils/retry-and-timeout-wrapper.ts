import { container } from "../../container";
import { Config } from "../../config";
import { CustomError } from "../errors/errors";
import { ErrorMetadata } from "../types";

const config = container.get(Config);

const RETRIES_LIMIT = config.retriesLimit;

export async function retryWithTimeout<T>(
  action: () => Promise<T>,
  options: {
    error: new (metadata?: ErrorMetadata) => CustomError;
    timeoutMs?: number;
  }
): Promise<T> {
  const timeoutMs = options.timeoutMs ?? config.actionTimeout;

  let lastError: unknown;

  for (let attempt = 1; attempt <= RETRIES_LIMIT; attempt++) {
    try {
      return await runWithTimeout(action, timeoutMs);
    } catch (error) {
      lastError = error;

      if (attempt === RETRIES_LIMIT) {
        throw new options.error({ original: error });
      }
    }
  }

  // unreachable, but keeps TS happy
  throw new options.error({ original: lastError });
}

function runWithTimeout<T>(action: () => Promise<T>, timeoutMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timeoutId = setTimeout(() => {
      reject(new Error("Action timeout"));
    }, timeoutMs);

    action()
      .then(resolve)
      .catch(reject)
      .finally(() => clearTimeout(timeoutId));
  });
}
