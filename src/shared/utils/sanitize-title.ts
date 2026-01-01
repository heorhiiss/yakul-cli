export const sanitizeTitle = (title: string) => {
  return title
    .replace(/[\\/]+/g, "-") // / or \ → dash
    .replace(/[:]+/g, " - ") // : → space-dash-space
    .replace(/[?]+/g, "") // ? → removed
    .replace(/[*]+/g, "x") // * → x
    .replace(/["]+/g, "'") // " → '
    .replace(/[<>]+/g, "") // < or > → removed
    .replace(/[|]+/g, "-") // | → dash
    .replace(/[\x00-\x1F]+/g, "") // control chars → removed
    .replace(/\s+/g, " ") // collapse spaces
    .trim();
};
