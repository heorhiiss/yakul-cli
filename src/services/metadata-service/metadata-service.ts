import ffmpeg from "fluent-ffmpeg";

import { container } from "../../container";

interface VideoMetadata {
  title?: string;
  show?: string;
  episodeNumber?: string;
  year?: string;
}

// TODO: Implement metadata embedding

export class MetadataService {
  embedMetadata(inputPath: string, outputPath: string, metadata: VideoMetadata): Promise<void> {
    return new Promise((resolve, reject) => {
      const command = ffmpeg(inputPath);

      Object.entries(metadata).forEach(([key, value]) => {
        command.outputOptions(`-metadata ${key}=${value}`);
      });

      command.videoCodec("copy").audioCodec("copy");

      command
        .save(outputPath)
        .on("end", () => resolve())
        .on("error", (err) => reject(err));
    });
  }
}

container.bind(MetadataService).toSelf().inSingletonScope();
