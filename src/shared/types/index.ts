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
