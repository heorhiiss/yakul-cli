import { container } from "../../container";
import { TranslationService, TranslationKey } from "../../services/translation-service/translation-service";
import { ErrorMetadata } from "../types/general";

export abstract class CustomError extends Error {
  original: unknown | null = null;
  metadata: Record<string, string> | null = null;

  constructor(metadata?: ErrorMetadata) {
    const translatedMessage = container.get(TranslationService).translate(metadata?.message as TranslationKey);

    super(translatedMessage);

    this.metadata = metadata?.metadata || null;
    this.original = metadata?.original || null;
  }
}

export class ParameterValidationError extends CustomError {
  static errorName = "ParameterValidationError";
  static errorMessage = `error.${ParameterValidationError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? ParameterValidationError.errorMessage });
  }
}

export class ActionTimeoutError extends CustomError {
  static errorName = "ActionTimeoutError";
  static errorMessage = `error.${ActionTimeoutError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? ActionTimeoutError.errorMessage });
  }
}

export class DownloadConfirmationError extends CustomError {
  static errorName = "DownloadConfirmationError";
  static errorMessage = `error.${DownloadConfirmationError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? DownloadConfirmationError.errorMessage });
  }
}
