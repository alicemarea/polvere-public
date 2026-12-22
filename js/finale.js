const INBOX_POS = { left: "44%", top: "26%" };
const INBOX_NOTICE = true;

function addLetterIcon(instant) {
  if (document.getElementById("letter-icon")) return;

  const pos = story.flags.homePos || {};
  const icon = document.createElement("div");
  icon.id = "letter-icon";
  icon.className = "icon" + (instant ? "" : " arriving");
  icon.innerHTML = `<span class="ico" data-icon="page"></span><span class="icon-label"></span>`;
  icon.querySelector(".icon-label").textContent = "untitled.txt";
  icon.style.left = pos.left || "14px";
  icon.style.top = pos.top || "112px";
  document.getElementById("desktop").appendChild(icon);
  paintIcons(icon);

  icon.addEventListener("click", (e) => {
    e.stopPropagation();
    document.querySelectorAll(".icon").forEach(i => i.classList.remove("selected"));
    icon.classList.add("selected");
  });

  icon.addEventListener("dblclick", () => {
    const node = FS.children.Documents.children["untitled.txt"];
    if (node) openDocument("untitled.txt", node);
  });
}

function closeLooseWindows() {
  document.querySelectorAll(".window.doc, .window.viewer, .window.explorer, .window.inbox, .window.mailview").forEach(w => {
    if (w.closeWindow && !w.classList.contains("recovery")) w.closeWindow();
  });
}

function typeText(el, text, speed) {
  return new Promise(resolve => {
    el.classList.add("typing");
    let i = 0;
    const timer = setInterval(() => {
      i++;
      el.textContent = text.slice(0, i);
      if (i >= text.length) {
        clearInterval(timer);
        resolve();
      }
    }, speed || 55);
  });
}

async function showEnding(instant) {
  if (document.getElementById("whiteout")) return;

  const layer = document.createElement("div");
  layer.id = "whiteout";
  layer.className = "whiteout" + (instant ? " instant" : "");

  const doc = document.createElement("div");
  doc.className = "ending-text";
  layer.appendChild(doc);
  document.body.appendChild(layer);

  if (instant) {
    layer.classList.add("on");
    doc.textContent = COPY.finalLine;
    return;
  }

  await wait(60);
  layer.classList.add("on");
  await wait(5400);
  await typeText(doc, COPY.finalLine, 70);
}

function sceneInbox() {
  return new Promise(resolve => {
    const icon = addDesktopIcon({
      id: "inbox-icon",
      label: "messages",
      left: INBOX_POS.left,
      top: INBOX_POS.top,
      onOpen: () => openInbox()
    });

    if (INBOX_NOTICE) {
      const total = INBOX_TOTAL.toLocaleString("en-US");
      showNotice(["NEW MESSAGES.", total + " unread."], {
        duration: 14000,
        onClick: () => openInbox()
      });
    }

    let settled = false;

    function check() {
      if (settled) return;
      if (document.querySelector(".window.inbox, .window.mailview")) return;
      settled = true;
      document.removeEventListener("polvere:windowclosed", onClosed);
      vanishIcon(icon);
      story.flags.inboxClosed = true;
      saveStory();
      resolve();
    }

    function onClosed(e) {
      const cls = e.detail.extraClass;
      if (cls.includes("inbox") || cls.includes("mailview")) setTimeout(check, 50);
    }

    document.addEventListener("polvere:windowclosed", onClosed);
    setTimeout(check, 60000);
  });
}

function freezeDesktop(ms) {
  const layer = document.createElement("div");
  layer.className = "freeze";
  document.body.appendChild(layer);
  return wait(ms).then(() => layer.remove());
}

function showRestorePanel(done) {
  const old = document.querySelector(".dialog-layer");
  if (old) old.remove();

  const layer = document.createElement("div");
  layer.className = "dialog-layer";

  const box = document.createElement("div");
  box.className = "gdialog message-in";
  box.innerHTML = `
    <div class="titlebar"><span class="title-text">Recovery</span></div>
    <div class="window-content dialog-body">
      <div class="dialog-main">
        <span class="ico dialog-icon" data-icon="dialog-question"></span>
        <div class="restore-info"></div>
      </div>
      <div class="progress"><div class="progress-fill"></div></div>
      <div class="dialog-buttons">
        <button type="button" class="gbutton default">RESTORE</button>
      </div>
    </div>
  `;

  const info = box.querySelector(".restore-info");
  COPY.restorePanel.forEach(line => {
    const p = document.createElement("p");
    p.textContent = line || "\u00a0";
    info.appendChild(p);
  });

  const button = box.querySelector(".gbutton");
  const progress = box.querySelector(".progress");
  const fill = box.querySelector(".progress-fill");

  button.addEventListener("click", () => {
    button.disabled = true;
    progress.classList.add("show");
    requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = "100%"; }));
    setTimeout(() => {
      layer.remove();
      done();
    }, 3800);
  });

  layer.appendChild(box);
  document.getElementById("desktop").appendChild(layer);
  paintIcons(box);
}

async function sceneRecovery() {
  closeLooseWindows();

  await sceneNotice(COPY.recoveryInterrupted, 6000);

  const win = createWindow({
    title: "Wastebasket",
    width: 460,
    height: 320,
    extraClass: "explorer recovery",
    icon: "trash",
    at: "center",
    content: FOLDER_MENUBAR + `
      <div class="file-area"></div>
      <div class="statusbar"><span class="status-text"></span></div>
    `
  });

  const entry = createEntry("untitled.mpg", { type: "video" });
  entry.classList.add("selected", "corrupt");
  win.querySelector(".file-area").appendChild(entry);
  win.querySelector(".status-text").textContent = "1 item, Free space: " + FREE_SPACE;

  await wait(1600);
  await new Promise(done => showRestorePanel(done));
  await freezeDesktop(1300);

  cut();
  await wait(CUT_MS * 0.6);
  if (document.body.contains(win)) win.closeWindow();

  showNotice(COPY.restored, { duration: 4000 });
  await wait(2500);
}

function sceneFinale() {
  return new Promise(resolve => {
    story.flags.finale = true;
    saveStory();

    const desktop = document.getElementById("desktop");

    const film = document.createElement("video");
    film.className = "wp-video finale";
    film.playsInline = true;
    film.preload = "auto";
    film.muted = false;
    film.src = FRAGMENT_SRC;
    desktop.prepend(film);

    let ended = false;

    async function endFinale() {
      if (ended) return;
      ended = true;
      await wait(1500);
      await showEnding(false);
      story.flags.finaleDone = true;
      saveStory();
      resolve();
    }

    film.addEventListener("canplay", () => {
      film.style.opacity = "1";
    }, { once: true });
    film.addEventListener("ended", endFinale);
    film.addEventListener("error", () => {
      film.remove();
      endFinale();
    });

    film.play().catch(() => {});
  });
}
