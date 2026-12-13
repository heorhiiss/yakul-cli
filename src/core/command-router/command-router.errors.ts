import { CustomError } from "../../shared/errors/errors";
import { ErrorMetadata } from "../../shared/types/general";

export class UnknownCommandError extends CustomError {
  static errorName = "UnknownCommandError";
  static errorMessage = `error.${UnknownCommandError.errorName}`;

  constructor(metadata?: ErrorMetadata) {
    super({ ...metadata, message: metadata?.message ?? UnknownCommandError.errorMessage });
  }
}
