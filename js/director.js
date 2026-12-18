const REVEALS = {
  flower: ["isthereaway.png", "toneverforget.png"],
  luca: ["justsothatitneverhappensagain.png"],
  reveal: ["asyoufade.png"]
};

function revealAfter(id) {
  (REVEALS[id] || []).forEach(name => revealEntry(["Photographs"], name));
}

function vanishUser() {
  story.flags.vanished = true;
  saveStory();
  closeFolderWindows();

  const user = document.querySelector('.icon[data-open="archive"]');
  if (user) {
    user.classList.add("vanishing");
    setTimeout(() => { user.style.display = "none"; }, 2300);
  }

  setTimeout(() => addLetterIcon(false), 2600);
}

const SCORE = [
  {
    id: "frag1",
    needs: "letterRead",
    gap: [1.5, 2.2],
    run: async () => {
      await sceneFragment(0);
      closeFolderWindows();
      story.flags.tint = true;
      saveStory();
      addTint(false);
      showNotice(COPY.reconnected, { duration: 4000 });
    }
  },
  {
    id: "flower",
    needs: "done_frag1",
    gap: [2, 3],
    cursor: true,
    run: async () => {
      await scenePhotoMessage({
        src: PHOTO_DIR + "flower.jpg",
        title: "IMG_0431.JPG",
        typed: COPY.flowerTyped,
        messageTitle: COPY.flowerTitle,
        closeAfter: 3500
      });
      revealAfter("flower");
    }
  },
  {
    id: "luca",
    needs: "done_flower",
    gap: [4, 5],
    run: async () => {
      await sceneImagePopup({
        src: PHOTO_DIR + "justsothat.jpg",
        title: "justsothatitneverhappensagain.png",
        duration: 7000
      });
      revealAfter("luca");
    }
  },
  {
    id: "house",
    needs: "done_luca",
    gap: [4, 5],
    hover: true,
    run: async () => {
      await new Promise(resolve => say(COPY.goBack, undefined, resolve));
      vanishUser();
      await wait(2800);
    }
  },
  {
    id: "wallpaper",
    needs: "done_house",
    gap: [2, 2.5],
    run: () => {
      changeWallpaper();
      return wait(2500);
    }
  },
  {
    id: "chat",
    needs: "done_wallpaper",
    gap: [12, 14],
    run: () => sceneChat()
  },
  {
    id: "reveal",
    needs: "done_chat",
    gap: [3, 4],
    run: async () => {
      await sceneImagePopup({
        src: PHOTO_DIR + "asyoufade.jpg",
        title: "asyoufade.png",
        duration: 9000,
        notice: COPY.faceRestored
      });
      revealAfter("reveal");
    }
  },
  {
    id: "inbox",
    needs: "done_reveal",
    gap: [3, 4],
    run: async () => {
      await sceneInbox();
      vanishIcon(document.getElementById("letter-icon"));
      closeLooseWindows();
    }
  },
  {
    id: "recovery",
    needs: "done_inbox",
    gap: [4, 5],
    run: () => (FINALE_NEEDS_RESTORE ? sceneRecovery() : wait(100))
  },
  {
    id: "finale",
    needs: "done_recovery",
    gap: [1, 1.5],
    run: () => sceneFinale()
  }
];

let activeBeat = false;
let lastEnd = Date.now();
let lastInput = Date.now();
let lastMove = 0;
let lastUserHover = 0;

const userIcon = document.querySelector('.icon[data-open="archive"]');

["mousedown", "keydown"].forEach(type => {
  document.addEventListener(type, () => { lastInput = Date.now(); });
});
document.addEventListener("mousemove", () => { lastMove = Date.now(); });
if (userIcon) {
  userIcon.addEventListener("mouseenter", () => { lastUserHover = Date.now(); });
}

function userNear() {
  if (!userIcon || userIcon.style.display === "none") return false;
  return userIcon.matches(":hover") || Date.now() - lastUserHover < 1500;
}

function calm() {
  if (document.querySelector(".dialog-layer, .notice")) return false;
  if (document.querySelector(".window.popup, .window.fragment, .window.livechat")) return false;
  return Date.now() - lastInput > 1200;
}

function needsMet(beat) {
  if (!beat.needs || story.flags[beat.needs]) return true;
  return beat.fallback ? (Date.now() - lastEnd) / 1000 > beat.fallback : false;
}

function tick() {
  if (activeBeat) return;
  if (!document.body.classList.contains("desktop-active")) return;

  const beat = SCORE.find(b => !story.flags["done_" + b.id]);
  if (!beat) return;

  if (!needsMet(beat)) {
    beat.since = null;
    return;
  }

  if (!beat.since) {
    beat.since = Date.now();
    beat.wait = (beat.gap[0] + Math.random() * (beat.gap[1] - beat.gap[0])) * 1000;
  }

  const waited = Date.now() - Math.max(beat.since, lastEnd);
  if (waited < beat.wait) return;
  if (!calm()) return;
  if (beat.cursor && Date.now() - lastMove > 600 && waited < beat.wait + 25000) return;
  if (beat.hover && !userNear() && waited < beat.wait + 25000) return;

  activeBeat = true;
  story.flags["done_" + beat.id] = true;
  saveStory();

  Promise.resolve()
    .then(() => beat.run())
    .catch(() => {})
    .then(() => {
      activeBeat = false;
      lastEnd = Date.now();
    });
}

setInterval(tick, 400);

const Director = {
  list() {
    return SCORE.map(b => b.id);
  },
  run(id) {
    const beat = SCORE.find(b => b.id === id);
    if (beat) beat.run();
  },
  jump(id) {
    const at = SCORE.findIndex(b => b.id === id);
    if (at < 0) return;

    SCORE.slice(0, at).forEach(b => {
      story.flags["done_" + b.id] = true;
      (REVEALS[b.id] || []).forEach(name => {
        const key = "Photographs/" + name;
        if (!story.revealed.includes(key)) story.revealed.push(key);
      });
    });

    Object.assign(story.flags, {
      userOpened: true,
      photo1: true,
      photo1Closed: true,
      photo2Seen: true,
      photosDone: true,
      letterRead: true
    });
    if (at > SCORE.findIndex(b => b.id === "frag1")) story.flags.tint = true;
    if (at > SCORE.findIndex(b => b.id === "house")) story.flags.vanished = true;
    if (at > SCORE.findIndex(b => b.id === "wallpaper")) story.flags.wp2 = true;

    ["Photographs", "Photographs/" + PHOTO_ROLES.second].forEach(k => {
      if (!story.revealed.includes(k)) story.revealed.push(k);
    });

    saveStory();
    location.reload();
  }
};

if (story.flags.wp2) wallpaperLayer("wp-2", WALLPAPER_2, 0, true);
if (story.flags.finaleDone) wallpaperLayer("wp-final", WALLPAPER_FINAL, 0, true);
if (story.flags.vanished && userIcon) userIcon.style.display = "none";
if (story.flags.done_house && !story.flags.done_inbox) addLetterIcon(true);