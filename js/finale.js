const INBOX_POS = { left: "44%", top: "26%" };
const SURGES = [
  { from: 24, to: 40, peak: 0.45, ramp: 1.5 },
  { from: 40, to: 56, peak: 0.85, ramp: 3 },
  { from: 68, to: 77, peak: 0.55, ramp: 3 }
];
const BLEND_MODE = "normal"; const AUDIO_MODE = "ghost";
const BLEND_SYNC = true;

function addLetterIcon(instant) {
  if (document.getElementById("letter-icon")) return;

  const user = document.querySelector('.icon[data-open="archive"]');
  const icon = document.createElement("div");
  icon.id = "letter-icon";
  icon.className = "icon" + (instant ? "" : " arriving");
  icon.innerHTML = `<span class="ico" data-icon="page"></span><span class="icon-label"></span>`;
  icon.querySelector(".icon-label").textContent = "untitled.txt";
  icon.style.left = (user && user.style.left) || "14px";
  icon.style.top = (user && user.style.top) || "112px";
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
  document.querySelectorAll(".window.doc, .window.viewer, .window.explorer").forEach(w => {
    if (w.closeWindow && !w.classList.contains("recovery")) w.closeWindow();
  });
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

    let settled = false;

    function onClosed(e) {
      if (e.detail.extraClass.includes("inbox")) settle();
    }

    function settle() {
      if (settled) return;
      settled = true;
      document.removeEventListener("polvere:windowclosed", onClosed);
      vanishIcon(icon);
      story.flags.inboxClosed = true;
      saveStory();
      resolve();
    }

    document.addEventListener("polvere:windowclosed", onClosed);

    setTimeout(() => {
      if (!document.querySelector(".window.inbox")) settle();
    }, 60000);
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
  const faceEyeReady = preloadImages(FACE_EYE);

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

  const ready = await faceEyeReady;

  if (ready.length) {
    const sequence = sceneFaceEye(ready);
    await wait(300);
    if (document.body.contains(win)) win.closeWindow();
    await sequence;
  } else {
    cut();
    await wait(CUT_MS * 0.6);
    if (document.body.contains(win)) win.closeWindow();
  }

  await new Promise(done => sayTyped(COPY.whereDidYouGo, COPY.whereTitle, done));

  showNotice(COPY.restored, { duration: 4000 });
  await wait(2500);
}

function surgeLevel(t) {
  let level = 0;

  SURGES.forEach(s => {
    const ramp = s.ramp || 3;
    let v = 0;

    if (t >= s.from && t <= s.to) {
      v = 1;
    } else if (t >= s.from - ramp && t < s.from) {
      v = (t - (s.from - ramp)) / ramp;
    } else if (t > s.to && t <= s.to + ramp) {
      v = 1 - (t - s.to) / ramp;
    }

    level = Math.max(level, v * s.peak);
  });

  return level;
}

function sceneFinale() {
  return new Promise(resolve => {
    story.flags.finale = true;
    saveStory();

    const desktop = document.getElementById("desktop");

    function makeVideo(className, src) {
      const v = document.createElement("video");
      v.className = className;
      v.playsInline = true;
      v.preload = "auto";
      v.muted = !SOUND_ON;
      v.src = src;
      return v;
    }

    const base = makeVideo("wp-video finale", FILM_SRC);
    const ghost = makeVideo("wp-video ghost", FRAGMENT_SRC);
    ghost.style.transition = "none";
    ghost.style.mixBlendMode = BLEND_MODE;
    desktop.prepend(ghost);
    desktop.prepend(base);

    let ghostOk = true;
    let ended = false;
    let frame = null;
    let blocked = false;

    function applyAudio(level) {
      if (!SOUND_ON || blocked) return;

      if (AUDIO_MODE === "both") {
        base.volume = 1;
        ghost.volume = 0.8;
      } else if (AUDIO_MODE === "ghost") {
        base.volume = 0;
        ghost.volume = 1;
      } else {
        base.volume = Math.max(0.15, 1 - level * 0.85);
        ghost.volume = Math.min(1, level);
      }
    }

    function loop() {
      const t = base.currentTime;
      let level = 0;

      if (ghostOk) {
        level = surgeLevel(t);
        ghost.style.opacity = String(level);

        if (BLEND_SYNC && !ghost.seeking && Math.abs(ghost.currentTime - t) > 0.3) {
          ghost.currentTime = t;
        }
      }

      applyAudio(level);
      frame = requestAnimationFrame(loop);
    }

    function endFinale() {
      if (ended) return;
      ended = true;
      cancelAnimationFrame(frame);
      ghost.remove();
      base.volume = 1;
      story.flags.finaleDone = true;
      saveStory();
      wallpaperLayer("wp-final", WALLPAPER_FINAL, 0, true);
      resolve();
    }

    function unlockOnGesture() {
      const unlock = () => {
        base.muted = false;
        ghost.muted = false;
        blocked = false;
        document.removeEventListener("mousedown", unlock);
        document.removeEventListener("keydown", unlock);
      };
      document.addEventListener("mousedown", unlock);
      document.addEventListener("keydown", unlock);
    }

    function startPlay(video) {
      video.play().catch(() => {
        video.muted = true;
        blocked = true;
        unlockOnGesture();
        video.play().catch(() => {});
      });
    }

    ghost.addEventListener("error", () => {
      ghostOk = false;
      ghost.remove();
    });

    base.addEventListener("canplay", () => {
      base.style.opacity = "1";
    }, { once: true });
    base.addEventListener("ended", endFinale);
    base.addEventListener("error", () => {
      base.remove();
      endFinale();
    });

    startPlay(base);
    startPlay(ghost);
    loop();
  });
}