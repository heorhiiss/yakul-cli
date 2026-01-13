- [x] Add some kind of code that confirms download  
       _Maybe check bytes of subtitle files and if they are the same as downloaded, maybe do the same for videos._

- [ ] Add more robust CLI in terms of parameters

  - Option 1: Make passing of options like in ffmpeg.
  - Option 2: Make CLI more interactive: after start, user is prompted firstly about aniwatch id, then about path of saving, etc.

- [x] Add better error handling  
       _Sometimes it fails silently. Sometimes anime are not downloaded._

- [x] Add retries  
       _Sometimes errors occur; it would be great to add retries in many places with dependencies on aniwatch._

- [ ] Improve progress logging  
       _Currently, combining of parts is not included. While user is waiting until all parts are combined, they see 100%._

- [ ] Maybe add concurrent downloading of episodes  
       _Aniwatch reduces speed to about 3 Mbps. Downloading a few episodes at once might be more efficient. Try it with different instances of the app running in different terminals._

- [ ] Add episode metadata to files

- [ ] Handle "Anime not found" case

- [ ] Possibly use Anilist ID  
       _The Anilist ID is available in the anime page response and can be used to fetch data from Anilist._

- [ ] Solve problem with subtitles

- [ ] Maybe replace ffmpeg

- [ ] Solve need in pupeteer stealth rebuil

Error handler it looks like some of error objects are not consoled:

Error: Failed to extract anime sources

ActionTimeoutError: Action took longer then expected
at Timeout.\_onTimeout (D:\projects\yakul-cli\dist\shared\utils\retry-and-timeout-wrapper.js:17:28)
at listOnTimeout (node:internal/timers:581:17)
at process.processTimers (node:internal/timers:519:7) {
original: null,
metadata: null
}

Loooks like media server from wich we fetch master playlist has rate limiting. But it should not be a problem since for sequentional downloading of 50 episodes everything is okay

Logging example

-> means that with event this text is being replaces with another

Welcome to Yakul CLI!

Scraping sources -> Downloading Anime

Anime: Naruto: Shippuden
Episodes: 500
Quality: 720
Output: D:\naruto-shippuden

Episode 3: scraping sources -> Episode 3 ▸ Downloading 720p • 32% • 1.4 MB/s • ETA 00:41 • Elapsed 00:19 -> Episode 3: downloaded

Anime: Naruto: Shippuden
Episodes: 500
Quality: 720
Output: D:\naruto-shippuden

Episode 355 — 90% [████████████████████████████████████░░░░] ETA: 7s

Error: Video download failed.

AxiosError: stream has been aborted
at IncomingMessage.handlerStreamAborted (D:\projects\yakul-cli\node*modules\axios\dist\node\axios.cjs:3277:23)
at IncomingMessage.emit (node:events:524:28)
at IncomingMessage.\_destroy (node:\_http_incoming:221:10)
at \_destroy (node:internal/streams/destroy:121:10)
at IncomingMessage.destroy (node:internal/streams/destroy:83:5)
at TLSSocket.socketCloseListener (node:\_http_client:464:11)
at TLSSocket.emit (node:events:536:35)
at node:net:343:12
at TCP.done (node:\_tls_wrap:648:7)
at Axios.request (D:\projects\yakul-cli\node_modules\axios\dist\node\axios.cjs:4483:41)
at process.processTicksAndRejections (node:internal/process/task_queues:95:5)
at async PlaylistQuery.get (D:\projects\yakul-cli\dist\shared\queries\base-query.js:27:24)
at async PlaylistQuery.fetch (D:\projects\yakul-cli\dist\shared\queries\playlist-query\playlist-query.js:7:34)
at async D:\projects\yakul-cli\dist\services\video-downloader\video-downloader.js:137:30
at async retryWrapper (D:\projects\yakul-cli\dist\shared\utils\retry-wrapper.js:12:20)
at async VideoDownloader.fetchSegment (D:\projects\yakul-cli\dist\services\video-downloader\video-downloader.js:136:16)
at async VideoDownloader.downloadSegments (D:\projects\yakul-cli\dist\services\video-downloader\video-downloader.js:110:25)
at async VideoDownloader.download (D:\projects\yakul-cli\dist\services\video-downloader\video-downloader.js:78:29)
at async EpisodeService.download (D:\projects\yakul-cli\dist\services\episode-service\episode-service.js:55:9) {
code: 'ERR_BAD_RESPONSE',
config: {
transitional: {
silentJSONParsing: true,
forcedJSONParsing: true,
clarifyTimeoutError: false
},
adapter: [ 'xhr', 'http', 'fetch' ],
transformRequest: [ [Function: transformRequest] ],
transformResponse: [ [Function: transformResponse] ],
timeout: 10000,
xsrfCookieName: 'XSRF-TOKEN',
xsrfHeaderName: 'X-XSRF-TOKEN',
maxContentLength: -1,
maxBodyLength: -1,
env: { FormData: [Function [FormData]], Blob: [class Blob] },
validateStatus: [Function: validateStatus],
headers: Object [AxiosHeaders] {
Accept: 'application/json, text/plain, */_',
'Content-Type': undefined,
'sec-ch-ua-platform': '"Windows"',
referer: 'https://megacloud.blog/',
'accept-language': 'en-US,en;q=0.9',
'sec-ch-ua': '"Not.A/Brand";v="99", "Chromium";v="136"',
'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36',
'sec-ch-ua-mobile': '?0',
'cache-control': 'no-cache, no-store, must-revalidate',
pragma: 'no-cache',
expires: '0',
'Accept-Encoding': 'gzip, compress, deflate, br'
},
responseType: 'arraybuffer',
method: 'get',
url: 'https://windytrail24.online/_v7/d295bb8f87c338649c5fb899205619ee2017c3aff704b2955943b554ebd621ac9d7ce9ea5d5d274f0dfcf2e6a30a78381e04c3d754ecdb3a3c3e28ea95508e10e4754a4f006705f86507c5c54edb4209d23a3084e1a151e3eda0ee4d4b11f22e1fb375ba589087231b497e79b6e9749e68c81ebb89e67572f0acb63161f01be0/seg-405-f1-v1-a1.png',
allowAbsoluteUrls: true,
data: undefined
},
request: <ref *1> ClientRequest {
\_events: [Object: null prototype] {
abort: [Function (anonymous)],
aborted: [Function (anonymous)],
connect: [Function (anonymous)],
error: [Function (anonymous)],
socket: [Function (anonymous)],
timeout: [Function (anonymous)],
finish: [Function: requestOnFinish]
},
\_eventsCount: 7,
\_maxListeners: undefined,
outputData: [],
outputSize: 0,
writable: true,
destroyed: true,
\_last: true,
chunkedEncoding: false,
shouldKeepAlive: true,
maxRequestsOnConnectionReached: false,
\_defaultKeepAlive: true,
useChunkedEncodingByDefault: false,
sendDate: false,
\_removedConnection: false,
\_removedContLen: false,
\_removedTE: false,
strictContentLength: false,
\_contentLength: 0,
\_hasBody: true,
\_trailer: '',
finished: true,
\_headerSent: true,
\_closed: true,
socket: TLSSocket {
\_tlsOptions: [Object],
\_secureEstablished: true,
\_securePending: false,
\_newSessionPending: false,
\_controlReleased: true,
secureConnecting: false,
\_SNICallback: null,
servername: 'windytrail24.online',
alpnProtocol: false,
authorized: true,
authorizationError: null,
encrypted: true,
\_events: [Object: null prototype],
\_eventsCount: 11,
connecting: false,
\_hadError: false,
\_parent: null,
\_host: 'windytrail24.online',
\_closeAfterHandlingError: false,
\_readableState: [ReadableState],
\_writableState: [WritableState],
allowHalfOpen: false,
\_maxListeners: undefined,
\_sockname: null,
\_pendingData: null,
\_pendingEncoding: '',
server: undefined,
\_server: null,
ssl: null,
\_requestCert: true,
\_rejectUnauthorized: true,
timeout: 10000,
parser: null,
\_httpMessage: [Circular *1],
autoSelectFamilyAttemptedAddresses: [Array],
[Symbol(alpncallback)]: null,
[Symbol(res)]: null,
[Symbol(verified)]: true,
[Symbol(pendingSession)]: null,
[Symbol(async_id_symbol)]: 27960947,
[Symbol(kHandle)]: null,
[Symbol(lastWriteQueueSize)]: 0,
[Symbol(timeout)]: Timeout {
\_idleTimeout: -1,
\_idlePrev: null,
\_idleNext: null,
\_idleStart: 19108112,
\_onTimeout: null,
\_timerArgs: undefined,
\_repeat: null,
\_destroyed: true,
[Symbol(refed)]: false,
[Symbol(kHasPrimitive)]: false,
[Symbol(asyncId)]: 27960956,
[Symbol(triggerId)]: 27960951
},
[Symbol(kBuffer)]: null,
[Symbol(kBufferCb)]: null,
[Symbol(kBufferGen)]: null,
[Symbol(shapeMode)]: true,
[Symbol(kCapture)]: false,
[Symbol(kSetNoDelay)]: false,
[Symbol(kSetKeepAlive)]: true,
[Symbol(kSetKeepAliveInitialDelay)]: 60,
[Symbol(kBytesRead)]: 636,
[Symbol(kBytesWritten)]: 819,
[Symbol(connect-options)]: [Object]
},
\_header: 'GET /\_v7/d295bb8f87c338649c5fb899205619ee2017c3aff704b2955943b554ebd621ac9d7ce9ea5d5d274f0dfcf2e6a30a78381e04c3d754ecdb3a3c3e28ea95508e10e4754a4f006705f86507c5c54edb4209d23a3084e1a151e3eda0ee4d4b11f22e1fb375ba589087231b497e79b6e9749e68c81ebb89e67572f0acb63161f01be0/seg-405-f1-v1-a1.png HTTP/1.1\r\n' +
'Accept: application/json, text/plain, _/\_\r\n' +
'sec-ch-ua-platform: "Windows"\r\n' +
'referer: https://megacloud.blog/\r\n' +
'accept-language: en-US,en;q=0.9\r\n' +
'sec-ch-ua: "Not.A/Brand";v="99", "Chromium";v="136"\r\n' +
'user-agent: Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36\r\n' +
'sec-ch-ua-mobile: ?0\r\n' +
'cache-control: no-cache, no-store, must-revalidate\r\n' +
'pragma: no-cache\r\n' +
'expires: 0\r\n' +
'Accept-Encoding: gzip, compress, deflate, br\r\n' +
'Host: windytrail24.online\r\n' +
'Connection: keep-alive\r\n' +
'\r\n',
\_keepAliveTimeout: 0,
\_onPendingData: [Function: nop],
agent: Agent {
\_events: [Object: null prototype],
\_eventsCount: 2,
\_maxListeners: undefined,
defaultPort: 443,
protocol: 'https:',
options: [Object: null prototype],
requests: [Object: null prototype] {},
sockets: [Object: null prototype] {},
freeSockets: [Object: null prototype] {},
keepAliveMsecs: 1000,
keepAlive: true,
maxSockets: Infinity,
maxFreeSockets: 256,
scheduling: 'lifo',
maxTotalSockets: Infinity,
totalSocketCount: 0,
maxCachedSessions: 100,
\_sessionCache: [Object],
[Symbol(shapeMode)]: false,
[Symbol(kCapture)]: false
},
socketPath: undefined,
method: 'GET',
maxHeaderSize: undefined,
insecureHTTPParser: undefined,
joinDuplicateHeaders: undefined,
path: '/\_v7/d295bb8f87c338649c5fb899205619ee2017c3aff704b2955943b554ebd621ac9d7ce9ea5d5d274f0dfcf2e6a30a78381e04c3d754ecdb3a3c3e28ea95508e10e4754a4f006705f86507c5c54edb4209d23a3084e1a151e3eda0ee4d4b11f22e1fb375ba589087231b497e79b6e9749e68c81ebb89e67572f0acb63161f01be0/seg-405-f1-v1-a1.png',
\_ended: false,
res: IncomingMessage {
\_events: [Object],
\_readableState: [ReadableState],
\_maxListeners: undefined,
socket: [TLSSocket],
httpVersionMajor: 1,
httpVersionMinor: 1,
httpVersion: '1.1',
complete: false,
rawHeaders: [Array],
rawTrailers: [],
joinDuplicateHeaders: undefined,
aborted: true,
upgrade: false,
url: '',
method: null,
statusCode: 200,
statusMessage: 'OK',
client: [TLSSocket],
\_consuming: true,
\_dumped: false,
req: [Circular *1],
\_eventsCount: 4,
responseUrl: 'https://windytrail24.online/_v7/d295bb8f87c338649c5fb899205619ee2017c3aff704b2955943b554ebd621ac9d7ce9ea5d5d274f0dfcf2e6a30a78381e04c3d754ecdb3a3c3e28ea95508e10e4754a4f006705f86507c5c54edb4209d23a3084e1a151e3eda0ee4d4b11f22e1fb375ba589087231b497e79b6e9749e68c81ebb89e67572f0acb63161f01be0/seg-405-f1-v1-a1.png',
redirects: [],
[Symbol(shapeMode)]: true,
[Symbol(kCapture)]: false,
[Symbol(kHeaders)]: [Object],
[Symbol(kHeadersCount)]: 38,
[Symbol(kTrailers)]: null,
[Symbol(kTrailersCount)]: 0
},
aborted: false,
timeoutCb: [Function: emitRequestTimeout],
upgradeOrConnect: false,
parser: null,
maxHeadersCount: null,
reusedSocket: false,
host: 'windytrail24.online',
protocol: 'https:',
\_redirectable: Writable {
\_events: [Object],
\_writableState: [WritableState],
\_maxListeners: undefined,
\_options: [Object],
\_ended: true,
\_ending: true,
\_redirectCount: 0,
\_redirects: [],
\_requestBodyLength: 0,
\_requestBodyBuffers: [],
\_eventsCount: 3,
\_onNativeResponse: [Function (anonymous)],
\_currentRequest: [Circular *1],
\_currentUrl: 'https://windytrail24.online/_v7/d295bb8f87c338649c5fb899205619ee2017c3aff704b2955943b554ebd621ac9d7ce9ea5d5d274f0dfcf2e6a30a78381e04c3d754ecdb3a3c3e28ea95508e10e4754a4f006705f86507c5c54edb4209d23a3084e1a151e3eda0ee4d4b11f22e1fb375ba589087231b497e79b6e9749e68c81ebb89e67572f0acb63161f01be0/seg-405-f1-v1-a1.png',
\_timeout: null,
[Symbol(shapeMode)]: true,
[Symbol(kCapture)]: false
},
[Symbol(shapeMode)]: false,
[Symbol(kCapture)]: false,
[Symbol(kBytesWritten)]: 0,
[Symbol(kNeedDrain)]: false,
[Symbol(corked)]: 0,
[Symbol(kOutHeaders)]: [Object: null prototype] {
accept: [Array],
'sec-ch-ua-platform': [Array],
referer: [Array],
'accept-language': [Array],
'sec-ch-ua': [Array],
'user-agent': [Array],
'sec-ch-ua-mobile': [Array],
'cache-control': [Array],
pragma: [Array],
expires: [Array],
'accept-encoding': [Array],
host: [Array]
},
[Symbol(errored)]: null,
[Symbol(kHighWaterMark)]: 16384,
[Symbol(kRejectNonStandardBodyWrites)]: false,
[Symbol(kUniqueHeaders)]: null
}
}

HEADER

  <!-- YAKUL CLI - Your Anime Download Companion
  ------------------------------------------- -->

<!-- DETAILS
  Movie      : Akira
  Quality    : 1080p
  Output     : D:\anime\movies

  PROGRESS
  Status     : Downloading
  Size       : 576 MB / 2.40 GB
  Percent    : 24%
  Speed      : 4.2 MB/s
  Elapsed    : 02:10
  Remaining  : 08:45

  SUMMARY
  Status     : DOWNLOAD FINISHED
  File Size  : 2.40 GB
  Avg. Speed : 3.8 MB/s
  Total Time : 00:10:55 -->

<!--
  DETAILS
  Anime      : Naruto: Shippuden
  Quality    : 720p
  Output     : D:\anime\naruto-shippuden

  PROGRESS
  Downloaded : 49 / 500 (1.24 GB / 12.45 GB)
  Speed      : 1.4 MB/s
  Elapsed    : 05:12
  Remaining  : 45:20

  Downloading Episode 50 (50%, 00:40 ETA)

  SUMMARY
  Status     : FINISHED WITH ERRORS
  Downloaded : 49 / 500 Episodes (12.45 GB)
  Avg. Speed : 1.2 MB/s
  Total Time : 00:50:32 -->
