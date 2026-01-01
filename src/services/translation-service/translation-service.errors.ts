import { container } from "../../container";
import { TranslationService, TranslationKey } from "./translation-service";

// This error doesn't extend CustomError to not create circular dependency (Previously was a problem that CustomError in errors.ts was importing TranslationService to translate error messages, but TranslationService imports TranslationError, which extends CustomError, creating a cycle.)
export class TranslationError extends Error {
  static errorName = "TranslationError";
  static errorMessage = `error.${TranslationError.errorName}`;

  constructor(wrongKey: string) {
    const translatedMessage = container
      .get(TranslationService)
      .translate(TranslationError.errorMessage as TranslationKey, { key: wrongKey });

    super(translatedMessage);
  }
}
