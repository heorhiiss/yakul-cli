import { formatSize } from "./format-size";

export function formatSpeedPerSecond(bytesPerSecond: number): string {
  return `${formatSize(bytesPerSecond)}/s`;
}
