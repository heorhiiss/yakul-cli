import { BaseFetcher } from "../../core/base-classes/base-fetcher";
import { FetchingError } from "../../errors/custom-errors";

interface PlaylistFetcherOptions {
  url: string;
  returnBuffer?: boolean;
}

export class PlaylistFetcher extends BaseFetcher {
  static async fetch({ url, returnBuffer }: PlaylistFetcherOptions): Promise<string> {
    try {
      const { data } = await this.get(url, {
        responseType: returnBuffer ? "arraybuffer" : "text",
      });

      return data;
    } catch (e) {
      throw new FetchingError({ originial: e });
    }
  }
}
