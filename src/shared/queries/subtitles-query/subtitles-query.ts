import { BaseQuery } from "../base-query";

export class SubtitlesQuery extends BaseQuery {
  static async fetch({ url }: { url: string }): Promise<string> {
    const { data } = await this.get(url, {
      responseType: "text",
    });

    return data;
  }
}
