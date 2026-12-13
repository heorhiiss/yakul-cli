import { CustomError } from "../../shared/errors/errors";
import { ErrorMetadata } from "../../shared/types/general";

export class PlaylistParsingError extends CustomError {
  static errorName = "PlaylistParsingError";
  static errorMessage = `error.${PlaylistParsingError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? PlaylistParsingError.errorMessage });
  }
}
