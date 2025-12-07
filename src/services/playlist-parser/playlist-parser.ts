import { container } from "../../container";
import { PlaylistFetcher } from "../fetchers/playlist-fetcher";
import { parseM3U8Master } from "../../utils/parse-m3u8-master";

export class PlaylistParser {
  async parse(masterPlaylistUrl: string): Promise<string> {
    const m3u8MasterFile = await PlaylistFetcher.fetch({ url: masterPlaylistUrl });

    const sources = parseM3U8Master(m3u8MasterFile, masterPlaylistUrl.replace("/master.m3u8", ""));

    const preferredSourceUrl = sources[0].url; // First usually is the best quality

    return preferredSourceUrl;
  }
}

container.bind(PlaylistParser).toSelf();
