import { EpisodeDownloader } from "./downloaders/episode-downloader";

console.log(process.argv);

new EpisodeDownloader("the-light-of-a-firefly-forest-140", "68501", "./downloads").download();

// [
//   'C:\\Program Files\\nodejs\\node.exe',
//   'D:\\projects\\yakul-cli\\dist\\index.js',
//   'summer-ghost-17477',
//   './downloads'
// ]
