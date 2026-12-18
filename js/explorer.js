const ROOT_NAME = "user";
const FREE_SPACE = "4.8 GB";
const openFolders = {};

const FOLDER_MENUBAR = `
  <div class="menubar">
    <span><u>F</u>ile</span><span><u>E</u>dit</span><span><u>V</u>iew</span><span><u>P</u>laces</span><span><u>H</u>elp</span>
  </div>
`;

function getNode(path) {
  let node = FS;
  for (const name of path) {
    node = node.children[name];
    if (!node) return null;
  }
  return node;
}

function visibleNames(path) {
  const node = getNode(path);
  let names = Object.keys(node.children).filter(n => Story.visibility(path, n) !== "hidden");
  if (path.length === 0) names = Story.sortRoot(names);
  return names;
}

function createEntry(name, node) {
  const entry = document.createElement("div");
  entry.className = "entry";

  const ico = document.createElement("span");
  ico.className = "ico";

  if (node.type === "image" && node.src) {
    ico.classList.add("thumb");
    ico.style.backgroundImage = `url("${node.src}")`;
    const probe = new Image();
    probe.onerror = () => {
      ico.classList.remove("thumb");
      ico.style.backgroundImage = "";
      ico.dataset.icon = "page";
      paintIcons(ico);
    };
    probe.src = node.src;
  } else {
    ico.dataset.icon = node.type === "folder" ? "folder" : "page";
  }

  const label = document.createElement("span");
  label.className = "entry-label";
  label.textContent = name;

  entry.append(ico, label);
  paintIcons(entry);
  return entry;
}

function openFile(folderPath, name, node) {
  const target = Story.beforeOpen(folderPath, name, node);
  if (!target) return;

  if (target.type === "image") {
    openImageViewer(folderPath, name);
    Story.imageOpened(folderPath, name, lastCreatedWindow);
    return;
  }
  if (target.type === "message") {
    openChatViewer(name, target);
    return;
  }
  if (target.type === "video") {
    if (target.fragment) {
      openFragment(name, target);
    } else {
      openVideoPlayer(name, target);
    }
    return;
  }
  if (target.type === "text") {
    openDocument(name, target);
    return;
  }
  createWindow({
    title: name,
    width: 360,
    height: 220,
    content: `<p>Type: ${target.type}</p><p>This file type has no viewer yet.</p>`
  });
}

function refreshFolder(path) {
  const win = openFolders[path.join("/")];
  if (win && document.body.contains(win) && win.refresh) win.refresh();
}

function openFolder(path) {
  const key = path.join("/");
  const existing = openFolders[key];
  if (existing && document.body.contains(existing)) {
    existing.style.display = "flex";
    existing.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    return existing;
  }

  const name = path.length ? path[path.length - 1] : ROOT_NAME;

  const win = createWindow({
    title: name,
    width: 520,
    height: 340,
    extraClass: "explorer",
    icon: "folder",
    content: FOLDER_MENUBAR + `
      <div class="file-area"></div>
      <div class="statusbar has-parent">
        <button class="parent-btn"><span class="parent-name"></span><span>▾</span></button>
        <span class="status-text"></span>
      </div>
    `
  });
  openFolders[key] = win;

  const area = win.querySelector(".file-area");
  const statusEl = win.querySelector(".status-text");
  let statusTimer = null;

  function setStatus() {
    const special = path.length === 0 ? Story.lastAccessed() : null;
    if (special) {
      statusEl.textContent = special;
      return;
    }
    const count = visibleNames(path).length;
    statusEl.textContent = count + (count === 1 ? " item" : " items") + ", Free space: " + FREE_SPACE;
  }

  function flashStatus(text) {
    statusEl.textContent = text;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(setStatus, 3500);
  }

  function deselect() {
    area.querySelectorAll(".entry").forEach(x => x.classList.remove("selected"));
  }

  function render() {
    const node = getNode(path);
    area.innerHTML = "";

    visibleNames(path).forEach(childName => {
      const child = node.children[childName];
      const masked = Story.visibility(path, childName) === "masked";
      const shown = masked ? Object.assign({}, child, { src: undefined }) : child;
      const entry = createEntry(masked ? "???" : childName, shown);

      if (masked) {
        entry.classList.add("masked");
      } else if (Story.takeFresh(path, childName)) {
        entry.classList.add("fresh");
      }

      entry.addEventListener("click", (e) => {
        e.stopPropagation();
        deselect();
        entry.classList.add("selected");
      });

      entry.addEventListener("dblclick", () => {
        if (masked) {
          flashStatus(Story.copy.incomplete);
          return;
        }
        if (child.type === "folder") {
          openFolder([...path, childName]);
        } else {
          openFile(path, childName, child);
        }
      });

      area.appendChild(entry);
    });

    setStatus();
  }

  area.addEventListener("click", deselect);
  win.querySelector(".parent-name").textContent = name;

  const parentBtn = win.querySelector(".parent-btn");
  parentBtn.addEventListener("click", () => {
    if (parentBtn.classList.contains("open")) {
      closeMenus();
      return;
    }
    const items = [];
    for (let i = path.length; i >= 0; i--) {
      const p = path.slice(0, i);
      items.push({
        label: i === 0 ? ROOT_NAME : p[p.length - 1],
        icon: "folder",
        action: () => openFolder(p)
      });
    }
    openMenu(parentBtn, items, { up: true });
  });

  win.refresh = render;
  render();
  Story.folderOpened(path);
  return win;
}

function openExplorer() {
  return openFolder([]);
}
const videoShell = `
  <div class="menubar">
    <span>Movie</span><span>Edit</span><span>View</span><span>Go</span><span>Help</span>
  </div>
  <div class="video-screen">
    <video class="video-el" preload="metadata"></video>
    <div class="video-error" style="display:none"></div>
  </div>
  <div class="video-controls">
    <button class="vc-play">▶</button>
    <input class="vc-seek" type="range" min="0" max="1000" value="0">
    <span class="vc-time">0:00 / 0:00</span>
    <input class="vc-vol" type="range" min="0" max="100" value="80">
  </div>
  <div class="statusbar">Stopped</div>
`;

function formatTime(seconds) {
  if (!isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const secs = String(Math.floor(seconds % 60)).padStart(2, "0");
  return minutes + ":" + secs;
}

function openVideoPlayer(name, node) {
  const win = createWindow({
    title: name,
    width: 560,
    height: 420,
    extraClass: "video",
    content: videoShell
  });

  const video = win.querySelector(".video-el");
  const errorBox = win.querySelector(".video-error");
  const playBtn = win.querySelector(".vc-play");
  const seek = win.querySelector(".vc-seek");
  const time = win.querySelector(".vc-time");
  const vol = win.querySelector(".vc-vol");
  const status = win.querySelector(".statusbar");

  function showError() {
    video.style.display = "none";
    errorBox.style.display = "block";
    errorBox.textContent = `Could not play "${name}". The file is missing or damaged.`;
    status.textContent = "Error";
    playBtn.disabled = true;
    seek.disabled = true;
  }

  function updateTime() {
    seek.value = video.duration ? (video.currentTime / video.duration) * 1000 : 0;
    time.textContent = formatTime(video.currentTime) + " / " + formatTime(video.duration);
  }

  function togglePlay() {
    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }

  playBtn.addEventListener("click", togglePlay);
  video.addEventListener("click", togglePlay);

  video.addEventListener("play", () => {
    playBtn.textContent = "❚❚";
    status.textContent = "Playing";
  });
  video.addEventListener("pause", () => {
    playBtn.textContent = "▶";
    status.textContent = "Paused";
  });
  video.addEventListener("ended", () => {
    playBtn.textContent = "▶";
    status.textContent = "Stopped";
  });
  video.addEventListener("timeupdate", updateTime);
  video.addEventListener("loadedmetadata", updateTime);
  video.addEventListener("error", showError);

  seek.addEventListener("input", () => {
    if (video.duration) video.currentTime = (seek.value / 1000) * video.duration;
  });
  vol.addEventListener("input", () => {
    video.volume = vol.value / 100;
  });

  video.volume = 0.8;

  if (node.src) {
    video.src = node.src;
  } else if (!node.blank) {
    showError();
  }
}
const docShell = `
  <div class="menubar">
    <span>File</span><span>Edit</span><span>View</span><span>Search</span><span>Tools</span><span>Documents</span><span>Help</span>
  </div>
  <pre class="doc-text"></pre>
  <div class="statusbar"></div>
`;

function openDocument(name, node) {
  const win = createWindow({
    title: name,
    width: 520,
    height: 400,
    extraClass: "doc",
    content: docShell
  });

  const text = node.text || "";
  const lines = text.split("\n").length;

  win.querySelector(".doc-text").textContent = text;
  win.querySelector(".statusbar").textContent = lines + (lines === 1 ? " line" : " lines");
}