export interface M3U8Variant {
  url: string;
  bandwidth?: string;
  resolution?: string;
  frameRate?: string;
  codecs?: string;
  [key: string]: string | undefined; // allow extra attributes
}

/**
 * Joins a base URL and a relative path, ensuring the path is appended to the base as a directory.
 * If the base does not end with '/', one is added.
 */
function joinUrl(base: string, path: string): string {
  if (!base.endsWith("/")) base += "/";
  return new URL(path, base).href;
}

export function parseM3U8Master(m3u8Content: string, baseUri: string): M3U8Variant[] {
  const lines = m3u8Content.split(/\r?\n/);
  const variants: M3U8Variant[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    // Regular variant streams (ignore I-frame streams)
    if (line.startsWith("#EXT-X-STREAM-INF:")) {
      const attributesLine = line.substring("#EXT-X-STREAM-INF:".length);
      const attributes: Record<string, string> = {};
      // Parse key=value pairs
      attributesLine.split(",").forEach((pair) => {
        const [k, v] = pair.split("=");
        if (k && v) {
          attributes[k.trim()] = v.replace(/^"|"$/g, "").trim();
        }
      });
      // Next non-comment, non-empty line is the URI
      let uri = "";
      let j = i + 1;
      while (j < lines.length && (!lines[j].trim() || lines[j].startsWith("#"))) j++;
      if (j < lines.length) {
        uri = lines[j].trim();
        i = j; // skip the URI line on next loop
      }
      variants.push({
        url: joinUrl(baseUri, uri),
        bandwidth: attributes["BANDWIDTH"],
        resolution: attributes["RESOLUTION"],
        frameRate: attributes["FRAME-RATE"],
        codecs: attributes["CODECS"],
        ...attributes,
      });
    }
  }

  return variants;
}
