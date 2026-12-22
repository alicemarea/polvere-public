const COPY = {
  resumed: [
    "SESSION RESUMED.",
    "Previous session was not terminated correctly.",
    "Some records may be incomplete."
  ],
  messageTitle: "Message",
  photosIntro: "I kept these pictures for you. Maybe they will help you remember something, but I'm not sure.\nStart with the first one. I hope you can make sense of them.",
  afterPhotos: "That is all I could save of them. But if you go back and look more carefully, there might be something.",
  imageRestored: ["IMAGE PREVIEW RESTORED.", "Original timestamp unavailable."],
  faceRestored: ["IMAGE PREVIEW RESTORED.", "Face detected."],
  reconnected: ["RECORDS RECONNECTED.", "Visual references found: 02."],
  incomplete: "Some records may be incomplete.",
  goBack: "are you sure you want to go back there? I don't think it's a good idea.",
  memoryTyped: [{ t: "my memory has faded, I can't recall any of these faces..." }],
  zoomTyped: [{ t: "where was I?" }],
  flowerTitle: "untitled.txt",
  flowerTyped: [
    { t: "luca, " },
    { w: 600 },
    { e: "last" },
    { w: 350 },
    { t: "as you held my hand. " },
    { w: 350 },
    { t: "we walked across..." },
    { w: 500 },
    { e: "last" },
    { w: 300 },
    { t: "I don't remember what I wanted to say." }
  ],
  recoveryInterrupted: ["RECOVERY INTERRUPTED.", "Original recording not found.", "Last known location:", "WASTEBASKET"],
  restorePanel: ["FILE: untitled.mpg", "TYPE: VIDEO", "FROM: marta", "STATUS: DELETED", "", "Restore this file?"],
  restored: ["ORIGINAL RECORD RESTORED.", "Playback available."],
  finalLine: "some absences never disappear from the internet",
  inboxError: "Restricted access. You do not have permission to open this message.",
  inboxTop: [
    { from: "luca", subject: "photos", date: "30 Sep 2005", attach: 2, open: true },
    { from: "marta", subject: "are you there?? please answer me", date: "30 Sep 2005" },
    { from: "sara", subject: "emma we are all worried, just tell us you're ok", date: "29 Sep 2005" },
    { from: "luca", subject: "nobody has heard from you since saturday", date: "29 Sep 2005" },
    { from: "dario", subject: "did you get the file? also call your mum", date: "28 Sep 2005" },
    { from: "marta", subject: "i keep calling. your phone is off", date: "28 Sep 2005" },
    { from: "newsletter", subject: "Your weekly digest is ready", date: "28 Sep 2005" },
    { from: "sara", subject: "are you still coming on friday?", date: "27 Sep 2005" },
    { from: "luca", subject: "emma?", date: "27 Sep 2005" },
    { from: "mum", subject: "please phone me when you can", date: "26 Sep 2005" },
    { from: "marta", subject: "ok. i'll wait.", date: "26 Sep 2005" },
    { from: "no-reply", subject: "Mail delivery failed: returning message to sender", date: "26 Sep 2005" },
    { from: "dario", subject: "re: photos from saturday", date: "25 Sep 2005" }
  ],
  mail: {
    from: "luca",
    to: "emma",
    date: "30 Sep 2005",
    subject: "photos",
    attachments: [
      { name: "eye.jpg", src: "assets/images/photos/eye.jpg" },
      { name: "face.jpg", src: "assets/images/photos/face.jpg" }
    ],
    body: "you were right, these are the only ones I could find. I hope they help you remember something. I don't know what else to say."
  },
  liveChat: {
    title: "marta",
    me: "emma",
    them: "marta",
    online: "marta is online",
    typing: "marta is typing...",
    steps: [
      { marta: "emma", typing: 900, after: 350 },
      { marta: "everyone is waiting for you", typing: 1200, after: 350 },
      { reply: 9000 },
      { marta: "where are you?", typing: 1200, after: 350 },
      { reply: 7000 },
      { lock: true },
      { pause: 800 },
      { marta: "can you please respond?", typing: 900, after: 350 },
      { marta: "I can see you're online", typing: 700, after: 350 },
      { marta: "are you still there?", typing: 900, after: 350 },
      { marta: "???", typing: 500, after: 350 },
      { pause: 1500 }
    ]
  }
};
