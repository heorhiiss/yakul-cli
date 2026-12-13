import { EpisodeDownloadEventType } from "../types/general";

export function formatStatus(event: EpisodeDownloadEventType): string {
  switch (event) {
    case "episode:download_initialized":
      return "Initializing";

    case "episode:scraping_started":
      return "Retrieving Info";

    case "episode:scraping_finished":
      return "Info Retrieved";

    case "episode:scraping_failed":
      return "Retrieval Failed";

    case "episode:subtitles_download_started":
      return "Downloading Subtitles";

    case "episode:subtitles_download_finished":
      return "Subtitles Downloaded";

    case "episode:subtitles_download_failed":
      return "Subtitles Downloading Failed";

    case "episode:subtitles_download_skipped":
      return "Subtitles Downloading Skipped";

    case "episode:video_download_started":
      return "Downloading Video";

    case "episode:video_progress_updated":
      return "Downloading Video";

    case "episode:video_download_finished":
      return "Video Downloaded";

    case "episode:video_download_failed":
      return "Download Failed";

    case "episode:formatting_started":
      return "Formatting Video";

    case "episode:formatting_finished":
      return "Formatting Complete";

    case "episode:download_finished":
      return "Download Complete";

    case "episode:download_failed":
      return "Download Failed";

    default:
      return "Unknown";
  }
}
