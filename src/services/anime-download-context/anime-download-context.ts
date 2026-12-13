import { container } from "../../container";

export class AnimeDownloadContext {
  private _isInitialized = false;
  private _animeId: string | null = null;
  private _outputPath: string | null = null;
  private _title: string | null = null;
  private _format: "tv" | "movie" | null = null;
  private _numberOfEpisodes: number | null = null;
  private _quality: number | null = null;

  private ensureInitialized(): void {
    if (!this._isInitialized) {
      throw new Error("AnimeDownloadContext is not initialized");
    }
  }

  initialize(animeId: string) {
    this._animeId = animeId;
    this._isInitialized = true;
  }

  setOutputPath(path: string) {
    this.ensureInitialized();
    this._outputPath = path;
  }

  setTitle(title: string) {
    this.ensureInitialized();
    this._title = title;
  }

  setFormat(format: "tv" | "movie") {
    this.ensureInitialized();
    this._format = format;
  }

  setNumberOfEpisodes(count: number) {
    this.ensureInitialized();
    this._numberOfEpisodes = count;
  }

  setQuality(quality: number) {
    this.ensureInitialized();
    this._quality = quality;
  }

  getAnimeId(): string {
    this.ensureInitialized();
    return this._animeId!;
  }

  getOutputPath(): string {
    this.ensureInitialized();
    return this._outputPath!;
  }

  getTitle(): string {
    this.ensureInitialized();
    return this._title!;
  }

  getFormat(): "tv" | "movie" {
    this.ensureInitialized();
    return this._format!;
  }

  getNumberOfEpisodes(): number {
    this.ensureInitialized();
    return this._numberOfEpisodes!;
  }

  getQuality(): number {
    this.ensureInitialized();
    return this._quality!;
  }

  getAnimeContext() {
    this.ensureInitialized();
    return {
      animeId: this._animeId!,
      outputPath: this._outputPath!,
      title: this._title!,
      format: this._format!,
      numberOfEpisodes: this._numberOfEpisodes!,
      quality: this._quality!,
    };
  }
}

container.bind(AnimeDownloadContext).toSelf().inSingletonScope();
