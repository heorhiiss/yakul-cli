import { BaseFetcher } from "../../core/base-classes/base-fetcher";
import { FetchingError } from "../../errors/custom-errors";

export class SubtitlesFetcher extends BaseFetcher {
  static async fetch({ url }: { url: string }): Promise<string> {
    try {
      const { data } = await this.get(url, {
        responseType: "text",
      });

      return data;
    } catch (e) {
      throw new FetchingError({ originial: e });
    }
  }
}
