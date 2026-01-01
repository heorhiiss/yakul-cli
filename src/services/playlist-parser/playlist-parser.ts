import { container } from "../../container";
import { PlaylistQuery } from "../../shared/queries/playlist-query/playlist-query";
import { parseM3U8Master } from "../../shared/utils/parse-m3u8-master";
import { retryWithTimeout } from "../../shared/utils/retry-and-timeout-wrapper";
import { PlaylistParsingError } from "./playlist-parser.error";

export class PlaylistParser {
  async parse(masterPlaylistUrl: string): Promise<string> {
    return retryWithTimeout(
      async () => {
        const m3u8MasterFile = await PlaylistQuery.fetch({ url: masterPlaylistUrl });

        const sources = parseM3U8Master(m3u8MasterFile, masterPlaylistUrl.replace("/master.m3u8", ""));

        const preferredSourceUrl = sources[0].url; // First is usually the best quality

        return preferredSourceUrl;
      },
      {
        error: PlaylistParsingError,
      }
    );
  }
}

container.bind(PlaylistParser).toSelf();
