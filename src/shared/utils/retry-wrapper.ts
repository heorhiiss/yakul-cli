import { Config } from "../../config";
import { container } from "../../container";
import { CustomError } from "../errors/errors";
import { ErrorMetadata } from "../types/general";

const config = container.get(Config);

const RETRIES_LIMIT = config.retriesLimit;

interface Options {
  retriesLimit?: number;
  retryDelay?: number;
  error?: new (metadata?: ErrorMetadata) => CustomError;
}

export const retryWrapper = async <T, TFailSilently extends boolean = false>(
  action: () => Promise<T>,
  options: Options = {},
): Promise<TFailSilently extends true ? T | undefined : T> => {
  const retriesLimit = options.retriesLimit ?? RETRIES_LIMIT;

  for (let attempt = 1; attempt <= retriesLimit; attempt++) {
    try {
      return await action();
    } catch (error) {
      if (attempt === retriesLimit) {
        throw options.error ? new options.error({ original: error }) : error;
      } else {
        if (options.retryDelay) {
          await new Promise((res) => setTimeout(res, options.retryDelay));
        }
      }
    }
  }

  // unreachable, but keeps TS happy
  throw new Error();
};
