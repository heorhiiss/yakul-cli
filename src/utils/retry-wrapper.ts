const RETRIES_LIMIT = 100;

export const retryWrapper = async <T>(fn: () => Promise<T>): Promise<T> => {
  let retires = 0;

  while (retires < RETRIES_LIMIT) {
    try {
      return await fn();
    } catch (e) {
      console.log(e);
      retires++;
    }
  }

  throw new Error("Maximum number of retries was reached");
};
