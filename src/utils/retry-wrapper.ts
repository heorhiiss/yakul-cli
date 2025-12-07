import { Config } from "../core/config";

const RETRIES_LIMIT = Config.retriesLimit;

export const retryWrapper = async <T>(fn: () => Promise<T>): Promise<T> => {
  let retries = 0;
  let lastError: any;

  while (retries < RETRIES_LIMIT) {
    try {
      return await fn();
    } catch (e) {
      lastError = e;
      retries++;
    }
  }

  throw lastError;
};
