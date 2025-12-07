export abstract class BaseDownloader {
  protected progress = 0;

  abstract download(...args: any[]): Promise<void>;
}
