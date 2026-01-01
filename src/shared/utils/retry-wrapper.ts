import { Config } from "../../config";
import { container } from "../../container";

const config = container.get(Config);

const RETRIES_LIMIT = config.retriesLimit;

interface Options<TFailSilently extends boolean> {
  retriesLimit?: number;
  failSilently?: TFailSilently;
}

export const retryWrapper = async <T, TFailSilently extends boolean = false>(
  action: () => Promise<T>,
  options: Options<TFailSilently> = {}
): Promise<TFailSilently extends true ? T | undefined : T> => {
  const retriesLimit = options.retriesLimit ?? RETRIES_LIMIT;

  for (let attempt = 1; attempt <= retriesLimit; attempt++) {
    try {
      return await action();
    } catch (error) {
      if (attempt === retriesLimit) {
        if (options?.failSilently) {
          return undefined as any;
        }

        throw error;
      }
    }
  }

  // unreachable, but keeps TS happy
  throw new Error();
};
