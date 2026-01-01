export default function arrayToKeyValuePairs(arr: string[]): [string, string][] {
  const res: [string, string][] = [];

  for (let i = 0; i < arr.length; i += 2) {
    res.push([arr[i], arr[i + 1]]);
  }

  return res;
}
