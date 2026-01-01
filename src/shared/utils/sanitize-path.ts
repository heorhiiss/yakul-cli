export default function sanitizePath(input: string): string {
  return input
    .replace(/:/g, " -")
    .replace(/[<>"/\\|?*`’]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
