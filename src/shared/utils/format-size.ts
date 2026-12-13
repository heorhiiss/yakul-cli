export function formatSize(bytes: number): string {
  if (bytes === 0) return "0 B";

  const units = ["B", "KB", "MB", "GB", "TB"];
  const k = 1024;
  const i = Math.floor(Math.log(Math.abs(bytes)) / Math.log(k));

  if (i >= units.length) {
    return `${(bytes / Math.pow(k, units.length - 1)).toFixed(1)} ${units[units.length - 1]}`;
  }

  const size = bytes / Math.pow(k, i);
  const formatted = size < 10 ? size.toFixed(1) : Math.round(size).toString();

  return `${formatted} ${units[i]}`;
}
