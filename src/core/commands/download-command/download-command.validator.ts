export class DownloadCommandValidator {
  static validateAnimeId(id: string): boolean {
    return /^[a-zA-Z0-9\-]+$/.test(id);
  }

  static validatePath(path: string): boolean {
    return Boolean(path && path.trim().length > 0);
  }
}
