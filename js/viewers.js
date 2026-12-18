const imageViewerShell = `
  <div class="menubar">
    <span>File</span><span>Edit</span><span>View</span><span>Image</span><span>Go</span><span>Help</span>
  </div>
  <div class="toolbar">
    <button class="v-prev">◀ Previous</button>
    <button class="v-next">Next ▶</button>
    <button class="v-zoom-in">Zoom In</button>
    <button class="v-zoom-out">Zoom Out</button>
    <button class="v-actual">1:1</button>
    <button class="v-fit">Best Fit</button>
  </div>
  <div class="v-canvas">
    <img class="v-img" alt="">
    <div class="v-error" style="display:none"></div>
  </div>
  <div class="statusbar"></div>
`;

function openImageViewer(folderPath, name) {
  const folder = getNode(folderPath);
  const images = Object.keys(folder.children).filter(n => folder.children[n].type === "image" && !folder.children[n].locked && !Story.isMasked(folderPath, n));
  let index = images.indexOf(name);
  let zoom = 1;

  const win = createWindow({
    title: name,
    width: 640,
    height: 480,
    extraClass: "viewer",
    content: imageViewerShell
  });

  const canvas = win.querySelector(".v-canvas");
  const img = win.querySelector(".v-img");
  const error = win.querySelector(".v-error");
  const status = win.querySelector(".statusbar");
  const btnPrev = win.querySelector(".v-prev");
  const btnNext = win.querySelector(".v-next");
  const btnZoomIn = win.querySelector(".v-zoom-in");
  const btnZoomOut = win.querySelector(".v-zoom-out");
  const btnActual = win.querySelector(".v-actual");
  const btnFit = win.querySelector(".v-fit");

  function updateStatus() {
    const current = images[index];
    const position = `${index + 1}/${images.length}`;
    if (img.style.display === "none") {
      status.textContent = `${current} | ${position}`;
    } else {
      status.textContent = `${current} | ${img.naturalWidth}x${img.naturalHeight} pixels | ${Math.round(zoom * 100)}% | ${position}`;
    }
  }

  function applyZoom() {
    if (!img.naturalWidth) return;
    img.style.width = img.naturalWidth * zoom + "px";
    img.style.height = img.naturalHeight * zoom + "px";
    updateStatus();
  }

  function fitToWindow() {
    if (!img.naturalWidth) return;
    const margin = 16;
    zoom = Math.min(
      (canvas.clientWidth - margin) / img.naturalWidth,
      (canvas.clientHeight - margin) / img.naturalHeight,
      1
    );
    applyZoom();
  }

  function show(i) {
    index = (i + images.length) % images.length;
    const current = images[index];
    win.querySelector(".title-text").textContent = current;
    win.taskBtn.textContent = current;
    error.style.display = "none";
    img.style.display = "block";
    img.src = folder.children[current].src;
    if (img.complete && img.naturalWidth > 0) fitToWindow();
  }

  img.addEventListener("load", fitToWindow);
  img.addEventListener("error", () => {
    img.style.display = "none";
    error.style.display = "block";
    error.textContent = `Could not load image "${images[index]}". Unrecognized image file format.`;
    updateStatus();
  });

  btnPrev.addEventListener("click", () => show(index - 1));
  btnNext.addEventListener("click", () => show(index + 1));
  btnZoomIn.addEventListener("click", () => { zoom = Math.min(zoom * 1.25, 8); applyZoom(); });
  btnZoomOut.addEventListener("click", () => { zoom = Math.max(zoom / 1.25, 0.05); applyZoom(); });
  btnActual.addEventListener("click", () => { zoom = 1; applyZoom(); });
  btnFit.addEventListener("click", fitToWindow);

  btnPrev.disabled = images.length < 2;
  btnNext.disabled = images.length < 2;

  show(index);
}
const SEEN_LABEL = "read";

const chatShell = `
  <div class="menubar">
    <span>Conversation</span><span>Edit</span><span>Options</span><span>Send To</span><span>Help</span>
  </div>
  <div class="chat-log"></div>
  <div class="chat-input-bar">
    <input class="chat-input" type="text" autocomplete="off">
  </div>
  <div class="statusbar"></div>
`;

function nowTime() {
  const now = new Date();
  return String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
}

function addChatLine(log, who, name, text, time, seen) {
  const line = document.createElement("div");
  line.className = "chat-line chat-" + who;

  const timeEl = document.createElement("span");
  timeEl.className = "chat-time";
  timeEl.textContent = "(" + time + ") ";

  const nameEl = document.createElement("span");
  nameEl.className = "chat-name";
  nameEl.textContent = name + ": ";

  const textEl = document.createElement("span");
  textEl.textContent = text;

  line.append(timeEl, nameEl, textEl);

  const seenEl = document.createElement("div");
  seenEl.className = "chat-seen";
  if (seen) seenEl.textContent = SEEN_LABEL + " " + seen;
  line.appendChild(seenEl);

  log.appendChild(line);
  log.scrollTop = log.scrollHeight;
  return seenEl;
}

function openChatViewer(name, node) {
  const chat = node.chat;

  const win = createWindow({
    title: "Conversation with " + chat.with,
    width: 480,
    height: 400,
    extraClass: "chat",
    content: chatShell
  });

  const log = win.querySelector(".chat-log");
  const input = win.querySelector(".chat-input");
  const status = win.querySelector(".statusbar");

  chat.messages.forEach(m => {
    const mine = m.from === "me";
    addChatLine(log, mine ? "me" : "them", mine ? chat.me : chat.with, m.text, m.time, m.seen);
  });

  if (chat.locked) {
    input.disabled = true;
    input.placeholder = "This conversation is archived.";
    status.textContent = "Archived conversation with " + chat.with;
    return;
  }

  status.textContent = chat.with + " is offline";
  input.addEventListener("keydown", (e) => {
    const text = input.value.trim();
    if (e.key !== "Enter" || !text) return;
    const seenEl = addChatLine(log, "me", chat.me, text, nowTime(), null);
    input.value = "";
    setTimeout(() => {
      seenEl.textContent = SEEN_LABEL + " " + nowTime();
    }, 2500);
  });
}
function openDocument(name, node) {
  const existing = Array.from(
    document.querySelectorAll(".window.doc")
  ).find(win => win.dataset.documentName === name);

  if (existing) {
    existing.style.display = "flex";
    existing.dispatchEvent(
      new MouseEvent("mousedown", { bubbles: true })
    );
    return existing;
  }

  const content = `
    <div class="menubar">
      <span><u>F</u>ile</span>
      <span><u>E</u>dit</span>
      <span><u>V</u>iew</span>
      <span><u>H</u>elp</span>
    </div>

    <div class="doc-canvas">
      <div class="doc-page">
        <pre class="doc-text"></pre>
      </div>
    </div>

    <div class="statusbar doc-statusbar">
      <span>Plain text</span>
      <span>Recovered fragment</span>
    </div>
  `;

  const win = createWindow({
    title: name,
    width: 620,
    height: 500,
    extraClass: "doc",
    icon: "page",
    content: content
  });

  win.dataset.documentName = name;
  win.querySelector(".doc-text").textContent = node.text || "";

  return win;
}