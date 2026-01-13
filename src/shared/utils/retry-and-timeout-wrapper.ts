import { container } from "../../container";
import { Config } from "../../config";
import { ActionTimeoutError, CustomError } from "../errors/errors";
import { ErrorMetadata } from "../types";

const config = container.get(Config);

const RETRIES_LIMIT = config.retriesLimit;

export async function retryWithTimeout<T>(
  action: () => Promise<T>,
  options: {
    error: new (metadata?: ErrorMetadata) => CustomError;
    errorMessage?: string;
    timeoutMs?: number;
  }
): Promise<T> {
  const timeoutMs = options.timeoutMs ?? config.actionTimeout;

  let lastError: unknown;

  for (let attempt = 1; attempt <= RETRIES_LIMIT; attempt++) {
    try {
      return await new Promise<T>((resolve, reject) => {
        const timeoutId = setTimeout(() => {
          console.log("ERROR", options.errorMessage);
          reject(new ActionTimeoutError());
        }, timeoutMs);

        action()
          .then(resolve)
          .catch(reject)
          .finally(() => clearTimeout(timeoutId));
      });
    } catch (error) {
      lastError = error;

      if (attempt === RETRIES_LIMIT) {
        throw new options.error({ original: error, message: options.errorMessage });
      }
    }
  }

  // unreachable, but keeps TS happy
  throw new Error();
}
