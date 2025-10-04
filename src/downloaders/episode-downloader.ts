import { fetchM3u8File } from "../fetchers/fetch-m3u8-file";
import { parseM3U8Master } from "../parsers/parse-m3u8-master";
import { retrieveSourcesFromPage } from "../retrievers/retrieve-sources-from-page";
import { SubtitleDownloader } from "./subtitle-downloader";
import { VideoDownloader } from "./video-donwloader";
import path from "path";

export class EpisodeDownloader {
  constructor(
    private readonly animeId: string,
    private readonly episodeId: string,
    private readonly basePath: string
  ) {}

  async download() {
    const streamingUrl = `https://aniwatchtv.to/watch/${this.animeId}?ep=${this.episodeId}`;
    const movieFolderPath = path.join(this.basePath, this.animeId, this.episodeId);

    const { masterM3u8FileUrl, subtitleUrls } = await retrieveSourcesFromPage(streamingUrl);
    const m3u8MasterFile = await fetchM3u8File(masterM3u8FileUrl);
    const baseUrl = masterM3u8FileUrl.replace("/master.m3u8", "");
    const qualities = parseM3U8Master(m3u8MasterFile, baseUrl);
    const preferredQuality = qualities[0];

    await new SubtitleDownloader().download(subtitleUrls, movieFolderPath);
    await new VideoDownloader().download(preferredQuality.url, path.join(movieFolderPath, `${this.episodeId}.mp4`));
  }
}
