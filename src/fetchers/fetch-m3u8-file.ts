import { axios } from "../modules/axios";

export async function fetchM3u8File(url: string, returnBuffer: boolean = false) {
  const { data } = await axios.get(url, {
    responseType: returnBuffer ? "arraybuffer" : "text",
  });

  return data;
}
