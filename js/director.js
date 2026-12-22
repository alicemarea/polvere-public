function resolveImage(baseName) {
  const list = [];
  ["assets/images/photos/", "assets/images/"].forEach(dir => {
    ["jpg", "png", "jpeg", "JPG", "PNG"].forEach(ext => list.push(dir + baseName + "." + ext));
  });

  return new Promise(resolve => {
    let i = 0;
    function next() {
      if (i >= list.length) {
        console.warn("POLVERE: image not found: " + baseName);
        resolve(list[0]);
        return;
      }
      const img = new Image();
      const src = list[i++];
      img.onload = () => resolve(src);
      img.onerror = next;
      img.src = src;
    }
    next();
  });
}

function turnUserIntoHome() {
  const old = document.querySelector('.icon[data-open="archive"]');
  if (!old) return document.getElementById("home-icon");

  closeFolderWindows();

  story.flags.homePos = { left: old.offsetLeft + "px", top: old.offsetTop + "px" };

  const home = old.cloneNode(true);
  home.id = "home-icon";
  home.removeAttribute("data-open");
  home.classList.remove("selected", "vanishing");
  const label = home.querySelector(".icon-label");
  if (label) label.textContent = "home";
  old.replaceWith(home);

  story.flags.homeSwap = true;
  saveStory();
  return home;
}

function waitForApproach(el, ms) {
  return new Promise(resolve => {
    let finished = false;
    let armed = null;

    function finish() {
      if (finished) return;
      finished = true;
      clearTimeout(armed);
      document.removeEventListener("mousemove", check);
      el.removeEventListener("dblclick", finish);
      resolve();
    }

    function check(e) {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      if (Math.hypot(e.clientX - cx, e.clientY - cy) < 130) finish();
    }

    armed = setTimeout(() => document.addEventListener("mousemove", check), 600);
    el.addEventListener("dblclick", finish);
    setTimeout(finish, ms);
  });
}

const SCORE = [
  {
    id: "frag1",
    needs: "letterRead",
    gap: [1.5, 2.2],
    max: 120000,
    run: async () => {
      await sceneFragment(0);
      closeFolderWindows();
      story.flags.tint = true;
      saveStory();
      addTint(false);
      showNotice(COPY.reconnected, { duration: 2500 });
    }
  },
  {
    id: "flower",
    needs: "done_frag1",
    gap: [0.3, 0.6],
    overNotice: true,
    max: 90000,
    run: async () => scenePhotoMessage({
      src: await resolveImage("flower"),
      title: "IMG_0431.JPG",
      typed: COPY.flowerTyped,
      messageTitle: COPY.flowerTitle,
      closeAfter: 2200
    })
  },
  {
    id: "luca",
    needs: "done_flower",
    gap: [0.5, 0.8],
    overNotice: true,
    max: 40000,
    run: async () => {
      turnUserIntoHome();
      return sceneImagePopup({
        src: await resolveImage("justsothat"),
        title: "justsothatitneverhappensagain.png",
        duration: 4500
      });
    }
  },
  {
    id: "house",
    needs: "done_luca",
    gap: [0.3, 0.6],
    run: async () => {
      const home = document.getElementById("home-icon") || turnUserIntoHome();

      if (home) await waitForApproach(home, 15000);
      await new Promise(resolve => say(COPY.goBack, undefined, resolve));

      story.flags.vanished = true;
      saveStory();
      if (home) vanishIcon(home);
      await wait(1800);
      addLetterIcon(false);
    }
  },
  {
    id: "wallpaper",
    needs: "done_house",
    gap: [1, 1.5],
    run: () => {
      changeWallpaper();
      return wait(2500);
    }
  },
  {
    id: "chat",
    needs: "done_wallpaper",
    gap: [2, 3],
    max: 90000,
    run: () => sceneChat()
  },
  {
    id: "reveal",
    needs: "done_chat",
    gap: [1.5, 2],
    max: 40000,
    run: async () => sceneImagePopup({
      src: await resolveImage("inthedistance"),
      title: "marta's birthday.png",
      duration: 9000,
      notice: COPY.faceRestored
    })
  },
  {
    id: "inbox",
    needs: "done_reveal",
    gap: [1.5, 2],
    run: async () => {
      await sceneInbox();
      vanishIcon(document.getElementById("letter-icon"));
      closeLooseWindows();
    }
  },
  {
    id: "recovery",
    needs: "done_inbox",
    gap: [3, 4],
    max: 120000,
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

["mousedown", "keydown"].forEach(type => {
  document.addEventListener(type, () => { lastInput = Date.now(); });
});
document.addEventListener("mousemove", () => { lastMove = Date.now(); });

const BLOCKERS = ".dialog-layer, .notice, .window.popup, .window.fragment, .window.livechat";

function calm(ignoreNotice) {
  const blockers = ignoreNotice ? BLOCKERS.replace(".notice, ", "") : BLOCKERS;
  if (document.querySelector(blockers)) return false;
  return Date.now() - lastInput > (ignoreNotice ? 400 : 1000);
}

function needsMet(beat) {
  if (!beat.needs || story.flags[beat.needs]) return true;
  return beat.fallback ? (Date.now() - lastEnd) / 1000 > beat.fallback : false;
}

function runBeat(beat) {
  let timedOut = false;
  const work = Promise.resolve().then(() => beat.run());
  if (!beat.max) return work;

  const limit = wait(beat.max).then(() => { timedOut = true; });
  return Promise.race([work, limit]).then(() => {
    if (!timedOut) return;
    console.warn("POLVERE: scene '" + beat.id + "' took too long, forcing it to close.");
    document.querySelectorAll(".window.livechat, .window.popup, .window.fragment").forEach(w => {
      if (w.closeWindow) w.closeWindow();
      else w.remove();
    });
  });
}

function tick() {
  if (activeBeat) return;
  if (!document.body.classList.contains("desktop-active")) return;

  if (story.flags.finaleDone && !document.getElementById("whiteout")) {
    showEnding(true);
    return;
  }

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
  if (!calm(beat.overNotice)) return;
  if (beat.cursor && Date.now() - lastMove > 600 && waited < beat.wait + 25000) return;

  activeBeat = true;
  story.flags["done_" + beat.id] = true;
  saveStory();

  runBeat(beat)
    .catch(err => console.error("POLVERE: error in scene '" + beat.id + "':", err))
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
  why() {
    const beat = SCORE.find(b => !story.flags["done_" + b.id]);
    console.log({
      next: beat ? beat.id : null,
      needs: beat ? beat.needs : null,
      needsMet: beat ? needsMet(beat) : null,
      sceneRunning: activeBeat,
      calm: calm(),
      blocking: Array.from(document.querySelectorAll(BLOCKERS)).map(e => e.className)
    });
  },
  jump(id) {
    const at = SCORE.findIndex(b => b.id === id);
    if (at < 0) return;
    const idx = name => SCORE.findIndex(b => b.id === name);

    SCORE.slice(0, at).forEach(b => {
      story.flags["done_" + b.id] = true;
    });

    Object.assign(story.flags, {
      userOpened: true,
      photo1: true,
      photo1Closed: true,
      photo2Seen: true,
      photosDone: true,
      zoomed: true,
      letterRead: true
    });
    if (at > idx("frag1")) story.flags.tint = true;
    if (at > idx("luca")) story.flags.homeSwap = true;
    if (at > idx("house")) story.flags.vanished = true;
    if (at > idx("wallpaper")) story.flags.wp2 = true;

    ["Photographs", "Photographs/" + PHOTO_ROLES.second].forEach(k => {
      if (!story.revealed.includes(k)) story.revealed.push(k);
    });

    saveStory();
    location.reload();
  }
};

if (story.flags.wp2) wallpaperLayer("wp-2", WALLPAPER_2, 0, true);
if (story.flags.homeSwap && !story.flags.vanished) turnUserIntoHome();
if (story.flags.vanished) {
  const gone = document.querySelector('#home-icon, .icon[data-open="archive"]');
  if (gone) gone.style.display = "none";
}
if (story.flags.done_house && !story.flags.done_inbox) addLetterIcon(true);
