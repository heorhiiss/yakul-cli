import { CustomError } from "../../shared/errors/errors";
import { ErrorMetadata } from "../../shared/types/general";

export class SubtitleDownloadError extends CustomError {
  static errorName = "SubtitleDownloadError";
  static errorMessage = `error.${SubtitleDownloadError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? SubtitleDownloadError.errorMessage });
  }
}
