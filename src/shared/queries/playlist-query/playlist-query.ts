import { retryWrapper } from "../../utils/retry-wrapper";
import { BaseQuery } from "../base-query";

interface PlaylistQueryOptions {
  url: string;
  returnBuffer?: boolean;
}

export class PlaylistQuery extends BaseQuery {
  static async fetch({ url, returnBuffer }: PlaylistQueryOptions): Promise<string> {
    const { data, status } = await this.get(url, {
      responseType: returnBuffer ? "arraybuffer" : "text",
    });

    return data;
  }
}
