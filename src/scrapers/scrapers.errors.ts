import { CustomError } from "../shared/errors/errors";
import { ErrorMetadata } from "../shared/types/general";

export class ScraperError extends CustomError {}

export class ScraperPageNotOpenedError extends ScraperError {
  static errorName = "ScraperPageNotOpenedError";
  static errorMessage = `error.${ScraperPageNotOpenedError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? ScraperPageNotOpenedError.errorMessage });
  }
}

export class ScraperNavigationError extends ScraperError {
  static errorName = "ScraperNavigationError";
  static errorMessage = `error.${ScraperNavigationError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? ScraperNavigationError.errorMessage });
  }
}

export class ScraperDataExtractionError extends ScraperError {
  static errorName = "ScraperDataExtractionError";
  static errorMessage = `error.${ScraperDataExtractionError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? ScraperDataExtractionError.errorMessage });
  }
}

export class ScraperElementNotFoundError extends ScraperError {
  static errorName = "ScraperElementNotFoundError";
  static errorMessage = `error.${ScraperElementNotFoundError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? ScraperElementNotFoundError.errorMessage });
  }
}

export class ScraperPageNotFoundError extends ScraperError {
  static errorName = "ScraperPageNotFoundError";
  static errorMessage = `error.${ScraperPageNotFoundError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? ScraperPageNotFoundError.errorMessage });
  }
}
