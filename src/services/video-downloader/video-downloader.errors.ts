import { CustomError } from "../../shared/errors/errors";
import { ErrorMetadata } from "../../shared/types/general";

export class VideoDownloadError extends CustomError {
  static errorName = "VideoDownloadError";
  static errorMessage = `error.${VideoDownloadError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? VideoDownloadError.errorMessage });
  }
}
