import { axios } from "../modules/axios";

export async function fetchSubtitles(url: string) {
  const { data } = await axios.get(url, {
    responseType: "text",
  });

  return data;
}
