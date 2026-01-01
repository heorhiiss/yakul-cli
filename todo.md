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
