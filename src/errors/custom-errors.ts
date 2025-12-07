import { inject, injectable } from "inversify";
import { container } from "../container";
import { TranslationKey, Translator } from "../services/translator/translator";

type ErrorMetadata<TMetadata extends Record<string, string> = any> = {
  originial?: unknown;
  metadata?: TMetadata;
  message?: string;
};

abstract class CustomError extends Error {
  originial: unknown | null = null;
  metadata: Record<string, string> | null = null;

  constructor(metadata?: ErrorMetadata) {
    const translatedMessage = container.get(Translator).translate(metadata?.message as TranslationKey);

    super(translatedMessage);

    this.metadata = metadata?.metadata || null;
    this.originial = metadata?.originial || null;
  }
}

export class DownloadError extends CustomError {
  static errorName = "DownloadError";
  static errorMessage = `error.${DownloadError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? DownloadError.errorMessage });
  }
}

export class NetworkError extends CustomError {
  static errorName = "NetworkError";
  static errorMessage = `error.${NetworkError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? NetworkError.errorMessage });
  }
}

export class UnknownCommandError extends CustomError {
  static errorName = "UnknownCommandError";
  static errorMessage = `error.${UnknownCommandError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? UnknownCommandError.errorMessage });
  }
}

export class ValidationError extends CustomError {
  static errorName = "ValidationError";
  static errorMessage = `error.${ValidationError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? ValidationError.errorMessage });
  }
}

export class VideoDownloadError extends CustomError {
  static errorName = "VideoDownloadError";
  static errorMessage = `error.${VideoDownloadError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? VideoDownloadError.errorMessage });
  }
}

export class ParsingError extends CustomError {
  static errorName = "ParsingError";
  static errorMessage = `error.${ParsingError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? ParsingError.errorMessage });
  }
}

export class SubtitleDownloadError extends CustomError {
  static errorName = "SubtitleDownloadError";
  static errorMessage = `error.${SubtitleDownloadError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? SubtitleDownloadError.errorMessage });
  }
}

export class FileSystemError extends CustomError {
  static errorName = "FileSystemError";
  static errorMessage = `error.${FileSystemError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? FileSystemError.errorMessage });
  }
}

export class TranslationError extends CustomError {
  static errorName = "TranslationError";
  static errorMessage = `error.${TranslationError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? TranslationError.errorMessage });
  }
}

export class ScrapingError extends CustomError {
  static errorName = "ScrapingError";
  static errorMessage = `error.${ScrapingError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? ScrapingError.errorMessage });
  }
}

export class FetchingError extends CustomError {
  static errorName = "FetchingError";
  static errorMessage = `error.${FetchingError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? FetchingError.errorMessage });
  }
}

@injectable()
export class ErrorFactory {
  constructor(@inject(Translator) private translator: Translator) {}

  create<T extends CustomError>(
    ErrorClass: new (message: string, metadata?: ErrorMetadata) => T,
    metadata?: ErrorMetadata
  ): T {
    const msg = this.translator.translate(`error.${ErrorClass.name}` as TranslationKey, metadata?.metadata);
    return new ErrorClass(msg, metadata);
  }

  throw<T extends CustomError>(
    ErrorClass: new (message: string, metadata?: ErrorMetadata) => T,
    metadata?: ErrorMetadata
  ): never {
    throw this.create(ErrorClass, metadata);
  }
}

container.bind(ErrorFactory).toSelf().inSingletonScope();
