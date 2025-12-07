import { logger } from "./dist/services/logger.js";

(() => {
  logger.downloadStart("Monotone/Colorfull", "1");

  let progress = 0;

  const downloads = [
    { name: "Monotone/Colorfull", id: "1" },
    { name: "A Friend", id: "2" },
    { name: "Sunrise", id: "3" },
    { name: "Nightfall", id: "4" },
    { name: "Dreamscape", id: "5" },
  ];

  let current = 0;

  function startDownload() {
    if (current >= downloads.length) return;
    const { name, id } = downloads[current];
    logger.downloadStart(name, id);

    progress = 0;
    const int = setInterval(() => {
      logger.downloadProgress((progress += 20));
      if (progress >= 100) {
        clearInterval(int);
        logger.downloadComplete(name, id);
        current++;
        startDownload();
      }
    }, 1000);
  }

  startDownload();
})();
