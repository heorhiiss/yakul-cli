import { ANIME_EVENTS, EPISODE_EVENTS } from "../constants/general";

export interface EpisodeData {
  id: string;
  number: number;
  title: string;
  link: string;
}

export interface AnimeData {
  id: string;
  format: string;
  title: string;
  episodes: EpisodeData[];
}

export interface ExtendedEpisodeData extends EpisodeData {
  fullTitle: string; // Sanitized title with Episode number
}

export type ErrorMetadata<TMetadata extends Record<string, string> = any> = {
  original?: unknown;
  metadata?: TMetadata;
  message?: string;
};

export type AnimeDownloadEventType = (typeof ANIME_EVENTS)[keyof typeof ANIME_EVENTS];
export type EpisodeDownloadEventType = (typeof EPISODE_EVENTS)[keyof typeof EPISODE_EVENTS];
