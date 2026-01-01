export function parseAniwatchUrl(rawUrl: string) {
  const url = new URL(rawUrl);

  const animeId = url.pathname.split("/").pop() || "";
  const episode = Number(url.searchParams.get("ep")) || null;

  return { animeId, episode };
}
