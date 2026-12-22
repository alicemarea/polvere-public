const STORY_KEY = "polvere-story-v9";
const ROOT_ORDER = ["Documents", "Photographs", "Videos", "????", "backup.zip"];
const CUT_STYLE = "black";
const CUT_MS = CUT_STYLE === "flash" ? 140 : 500;
const GARBLE_CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%^&*@!?~";

const PHOTO_ROLES = {
  first: "howitwas.png",
  second: "marta's birthday.png"
};
const STORY_PHOTOS = PHOTO_ROLES;
const NEVER_PHOTOS = [
  "summer.jpg",
  "unkwown.png",
  "isthereaway.png",
  "toneverforget.png",
  "justsothatitneverhappensagain.png",
  "asyoufade.png"
];

const GATED = {
  "Photographs": "masked",
  "Videos": "masked",
  "????": "masked",
  "backup.zip": "masked"
};
GATED["Photographs/" + PHOTO_ROLES.second] = "masked";
NEVER_PHOTOS.forEach(n => { GATED["Photographs/" + n] = "hidden"; });
if (FS.children["untitled folder"]) GATED["untitled folder"] = "hidden";
if (FS.children["Messages"]) GATED["Messages"] = "hidden";

function defaultStory() {
  return { revealed: ["Documents"], flags: {} };
}

function loadStory() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(STORY_KEY));
    if (saved && Array.isArray(saved.revealed)) return Object.assign(defaultStory(), saved);
  } catch (e) {}
  return defaultStory();
}

const story = loadStory();

function saveStory() {
  try {
    sessionStorage.setItem(STORY_KEY, JSON.stringify(story));
  } catch (e) {}
}

let freshKey = null;

function keyOf(path, name) {
  return path.concat(name).join("/");
}

function visibility(path, name) {
  const key = keyOf(path, name);
  if (key === "Photographs" && story.flags.photosDone) return "hidden";
  if (story.revealed.includes(key)) return "visible";
  return GATED[key] || "visible";
}

function isMasked(path, name) {
  return visibility(path, name) !== "visible";
}

function revealEntry(path, name) {
  const key = keyOf(path, name);
  if (story.revealed.includes(key)) return;
  story.revealed.push(key);
  freshKey = key;
  saveStory();
  if (typeof refreshFolder === "function") refreshFolder(path);
}

function takeFresh(path, name) {
  const key = keyOf(path, name);
  if (freshKey !== key) return false;
  freshKey = null;
  return true;
}

function sortRoot(names) {
  const rank = n => {
    const i = ROOT_ORDER.indexOf(n);
    return i === -1 ? ROOT_ORDER.length : i;
  };
  return names.slice().sort((a, b) => rank(a) - rank(b));
}

function lastAccessedLine() {
  return story.revealed.includes("Photographs") ? null : "Last accessed: Documents/untitled.txt";
}

function garble(text) {
  return text.replace(/[^\s]/g, () => GARBLE_CHARS[Math.floor(Math.random() * GARBLE_CHARS.length)]);
}

function showNotice(lines, options = {}) {
  const old = document.querySelector(".notice");
  if (old) old.remove();

  const box = document.createElement("div");
  box.className = "notice";
  lines.forEach((text, i) => {
    const p = document.createElement("p");
    if (i === 0) p.className = "notice-title";
    p.textContent = text;
    box.appendChild(p);
  });

  function hide() {
    box.classList.remove("visible");
    setTimeout(() => box.remove(), 700);
  }

  if (options.onClick) {
    box.classList.add("clickable");
    box.addEventListener("click", () => {
      options.onClick();
      hide();
    });
  }

  document.body.appendChild(box);
  requestAnimationFrame(() => requestAnimationFrame(() => box.classList.add("visible")));
  setTimeout(hide, options.duration || 6000);
}

function showMessage(text, onClose, options = {}) {
  const old = document.querySelector(".dialog-layer");
  if (old) {
    const handler = old._onClose;
    old.remove();
    if (handler) handler();
  }

  const layer = document.createElement("div");
  layer.className = "dialog-layer";
  layer._onClose = onClose || null;

  const box = document.createElement("div");
  box.className = "gdialog message-in";
  box.innerHTML = `
    <div class="titlebar"><span class="title-text"></span></div>
    <div class="window-content dialog-body">
      <div class="dialog-main">
        <span class="ico dialog-icon"></span>
        <p class="dialog-text"></p>
      </div>
      <div class="dialog-buttons">
        <button type="button" class="gbutton default">OK</button>
      </div>
    </div>
  `;

  box.querySelector(".title-text").textContent = options.title || COPY.messageTitle;
  box.querySelector(".dialog-icon").dataset.icon = "dialog-" + (options.icon || "info");
  box.querySelector(".dialog-text").textContent = text;
  box.querySelector(".gbutton").addEventListener("click", () => {
    const handler = layer._onClose;
    layer._onClose = null;
    layer.remove();
    if (handler) handler();
  });

  layer.appendChild(box);
  document.getElementById("desktop").appendChild(layer);
  paintIcons(box);
}

function blackout(ms) {
  const layer = document.createElement("div");
  layer.className = "blackout";
  document.body.appendChild(layer);
  setTimeout(() => layer.classList.add("out"), ms);
  setTimeout(() => layer.remove(), ms + 300);
}

function flash(ms) {
  const layer = document.createElement("div");
  layer.className = "flash";
  document.body.appendChild(layer);
  setTimeout(() => layer.classList.add("out"), ms);
  setTimeout(() => layer.remove(), ms + 300);
}

function cut() {
  if (CUT_STYLE === "flash") flash(140);
  else blackout(500);
}

function addTint(instant) {
  if (document.getElementById("tint-layer")) return;
  const layer = document.createElement("div");
  layer.id = "tint-layer";
  if (instant) layer.classList.add("instant");
  document.getElementById("desktop").prepend(layer);
  requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add("on")));
}

function closeFolderWindows() {
  document.querySelectorAll(".window.explorer").forEach(w => {
    if (w.closeWindow) w.closeWindow();
  });
}

function closeDocumentsWindow() {
  if (typeof openFolders === "undefined") return;
  const docs = openFolders["Documents"];
  if (docs && document.body.contains(docs) && docs.closeWindow) docs.closeWindow();
}

function desktopReady() {
  setTimeout(() => showNotice(COPY.resumed, { duration: 7000 }), 1200);
}

function folderOpened(path) {
  const here = path.join("/");

  if (here === "" && !story.flags.userOpened) {
    story.flags.userOpened = true;
    saveStory();
  }

  if (here === "Photographs") {
    closeDocumentsWindow();

    if (!story.flags.introShown) {
      story.flags.introShown = true;
      saveStory();
      setTimeout(() => showMessage(COPY.photosIntro), 800);
    }
  }
}

function imageOpened(path, name, win) {
  if (path.join("/") !== "Photographs") return;

  if (name === PHOTO_ROLES.first && !story.flags.photo1) {
    story.flags.photo1 = true;
    saveStory();
    setTimeout(() => sayTyped(COPY.memoryTyped), 1200);
  }

  if (name === PHOTO_ROLES.second && !story.flags.photo2Seen) {
    story.flags.photo2Seen = true;
    saveStory();
    setTimeout(() => showNotice(COPY.imageRestored), 900);
  }
}

function beforeOpen(path, name, node) {
  const here = path.join("/");

  if (here === "Documents" && name === "untitled.txt") {
    if (!story.flags.photosDone) {
      return Object.assign({}, node, { text: garble(node.text) });
    }
    if (!story.flags.letterRead) {
      story.flags.letterRead = true;
      saveStory();
    }
    return node;
  }

  return node;
}

document.addEventListener("click", (e) => {
  const button = e.target.closest(".v-zoom-in");
  if (!button || story.flags.zoomed) return;

  const win = button.closest(".window");
  const titleEl = win && win.querySelector(".title-text");
  if (titleEl && titleEl.textContent === PHOTO_ROLES.first) {
    story.flags.zoomed = true;
    saveStory();
    setTimeout(() => sayTyped(COPY.zoomTyped), 700);
  }
});

document.addEventListener("polvere:windowclosed", (e) => {
  const { title, extraClass } = e.detail;

  if (extraClass.includes("doc") && title === "untitled.txt") {
    if (!story.revealed.includes("Photographs")) revealEntry([], "Photographs");
    return;
  }

  if (!extraClass.includes("viewer")) return;

  if (title === PHOTO_ROLES.first && story.flags.photo1 && !story.flags.photo1Closed) {
    story.flags.photo1Closed = true;
    saveStory();
    revealEntry(["Photographs"], PHOTO_ROLES.second);
  }

  if (title === PHOTO_ROLES.second && story.flags.photo2Seen && !story.flags.photosDone) {
    story.flags.photosDone = true;
    saveStory();
    if (typeof refreshFolder === "function") refreshFolder([]);
    setTimeout(() => {
      showMessage(COPY.afterPhotos, () => {
        closeFolderWindows();
      });
    }, 700);
  }
});

const Story = {
  desktopReady,
  visibility,
  isMasked,
  reveal: revealEntry,
  takeFresh,
  sortRoot,
  lastAccessed: lastAccessedLine,
  folderOpened,
  imageOpened,
  beforeOpen,
  copy: COPY,
  notice: showNotice,
  message: showMessage,
  noteOpen() {},
  flag(name, value = true) {
    story.flags[name] = value;
    saveStory();
  },
  state() {
    return JSON.parse(JSON.stringify(story));
  },
  revealAll() {
    story.revealed = Object.keys(GATED).filter(k => !NEVER_PHOTOS.some(n => k === "Photographs/" + n));
    saveStory();
    if (typeof refreshFolder === "function") {
      refreshFolder([]);
      refreshFolder(["Photographs"]);
    }
  },
  reset() {
    try { sessionStorage.removeItem(STORY_KEY); } catch (e) {}
    location.reload();
  }
};

if (story.flags.tint) addTint(true);
