import { retryWrapper } from "../../utils/retry-wrapper";
import { BaseQuery } from "../base-query";

export class SubtitlesQuery extends BaseQuery {
  static async fetch({ url }: { url: string }): Promise<string> {
    const { data, status } = await this.get(url, {
      responseType: "text",
    });

    return data;
  }
}
