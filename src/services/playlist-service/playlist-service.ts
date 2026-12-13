import { container } from "../../container";
import { PlaylistQuery } from "../../shared/queries/playlist-query/playlist-query";
import { M3U8Variant, parseM3U8Master } from "../../shared/utils/parse-m3u8-master";
import { retryWrapper } from "../../shared/utils/retry-wrapper";

type Quality = "worst" | "best" | number;

export class PlaylistService {
  async getPlaylistSource(masterPlaylistUrl: string, preferredQuality: Quality) {
    const playlist = await this.fetchMasterPlaylist(masterPlaylistUrl);

    const sources = await this.parseMasterPlaylist(playlist, masterPlaylistUrl);

    return this.selectSourceByQuality(sources, preferredQuality);
  }

  private async fetchMasterPlaylist(masterPlaylistUrl: string): Promise<string> {
    return retryWrapper(async () => {
      const m3u8MasterFile = await PlaylistQuery.fetch({ url: masterPlaylistUrl });

      return m3u8MasterFile;
    });
  }

  private async parseMasterPlaylist(m3u8MasterFile: string, masterPlaylistUrl: string) {
    return retryWrapper(async () => {
      const sources = parseM3U8Master(m3u8MasterFile, masterPlaylistUrl.replace("/master.m3u8", ""));

      return this.normalizeSources(sources);
    });
  }

  private selectSourceByQuality(sources: Source[], targetQuality: Quality) {
    if (targetQuality === "best") {
      return sources.reduce((a, b) => (!a ? b : a.quality < b.quality ? b : a));
    }

    if (targetQuality === "worst") {
      return sources.reduce((a, b) => (!a ? b : a.quality > b.quality ? b : a));
    }

    let closest = sources[0];
    let smallestDiff = Math.abs(closest.quality - targetQuality);

    for (const source of sources) {
      const diff = Math.abs(source.quality - targetQuality);

      if (diff < smallestDiff) {
        smallestDiff = diff;
        closest = source;
      }
    }

    return closest;
  }

  private normalizeSources(sources: M3U8Variant[]) {
    return sources.map((source) => {
      const result: Source = {
        url: source.url,
        bandwidth: source.bandwidth,
        resolution: source.resolution,
        frameRate: source.frameRate,
        codecs: source.codecs,
      } as Source;

      if (result.resolution) {
        const match = result.resolution.match(/x(\d+)$/);

        if (match) {
          result.quality = Number(match[1]);
        }
      }

      return result;
    });
  }
}

interface Source {
  url: string;
  bandwidth: string;
  resolution: string;
  frameRate: string;
  codecs: string;
  quality: number;
}

container.bind(PlaylistService).toSelf();
