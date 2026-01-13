import axios, { AxiosError, AxiosRequestConfig } from "axios";
import { retryWrapper } from "../utils/retry-wrapper";

const headersToBypassAniwatchProtection = {
  "sec-ch-ua-platform": '"Windows"',
  referer: "https://megacloud.blog/",
  "accept-language": "en-US,en;q=0.9",
  "sec-ch-ua": '"Not.A/Brand";v="99", "Chromium";v="136"',
  "user-agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36",
  "sec-ch-ua-mobile": "?0",
};

const cacheHeaders = {
  "cache-control": "no-cache, no-store, must-revalidate",
  pragma: "no-cache",
  expires: "0",
};

const axiosInstance = axios.create({
  timeout: 10000,
  headers: { ...headersToBypassAniwatchProtection, ...cacheHeaders },
});

export abstract class BaseQuery {
  static axios = axiosInstance;

  static async get(url: string, options: AxiosRequestConfig) {
    const result = await BaseQuery.axios.get(url, options);

    return result;
  }
}
