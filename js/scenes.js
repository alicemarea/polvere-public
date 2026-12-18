const PHOTO_DIR = "assets/images/photos/";
const WALLPAPER_2 = "assets/images/wallpaper_2.jpg";
const WALLPAPER_FINAL = "assets/images/wallpaper_final.jpg";
const FRAGMENT_SRC = "assets/videos/film_damaged.mp4";
const FILM_SRC = "assets/videos/film.mp4";
const SOUND_ON = true;
const FINALE_NEEDS_RESTORE = true;
const FRAGMENT_GAP = 600;
const FRAGMENTS = [
  { start: 0, end: 3, width: 340 }
];
const FACE_EYE = [
  { src: PHOTO_DIR + "eye.jpg", fadeIn: 2600, hold: 2600, fadeOut: 2200 },
  { src: PHOTO_DIR + "face.jpg", fadeIn: 2600, hold: 3200, fadeOut: 2600 }
];

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function popupImage(src, title, done) {
  const probe = new Image();

  probe.onload = () => {
    const scale = Math.min(380 / probe.naturalWidth, 300 / probe.naturalHeight, 1);
    const w = Math.round(probe.naturalWidth * scale);
    const h = Math.round(probe.naturalHeight * scale);

    const win = createWindow({
      title,
      width: w + 10,
      height: h + 27,
      extraClass: "viewer popup",
      content: `<div class="v-canvas"></div>`
    });

    const img = document.createElement("img");
    img.className = "v-img";
    img.src = src;
    img.style.width = w + "px";
    img.style.height = h + "px";
    win.querySelector(".v-canvas").appendChild(img);

    const desktop = document.getElementById("desktop");
    const dw = desktop.clientWidth;
    const dh = desktop.clientHeight;
    const left = Math.random() < 0.5 ? dw * 0.06 : dw - win.offsetWidth - dw * 0.06;
    const top = 30 + Math.random() * Math.max(10, dh - win.offsetHeight - 80);
    win.style.left = Math.max(10, Math.round(left)) + "px";
    win.style.top = Math.round(top) + "px";

    done(win);
  };

  probe.onerror = () => done(null);
  probe.src = src;
}

function say(text, title, onClose) {
  const previous = COPY.messageTitle;
  if (title) COPY.messageTitle = title;
  showMessage(text, onClose);
  COPY.messageTitle = previous;
}

function sayTyped(steps, title, onClose) {
  say("", title, onClose);

  const layer = document.querySelector(".dialog-layer");
  const textEl = layer.querySelector(".dialog-text");
  const okBtn = layer.querySelector(".gbutton");
  textEl.classList.add("typing");
  okBtn.disabled = true;
  setTimeout(() => { okBtn.disabled = false; }, 30000);

  let buffer = "";
  let index = 0;
  let lastTyped = 0;

  function next() {
    if (!document.body.contains(textEl)) return;
    const step = steps[index++];

    if (!step) {
      okBtn.disabled = false;
      return;
    }

    if (step.w) {
      setTimeout(next, step.w);
    } else if (step.t) {
      let i = 0;
      const timer = setInterval(() => {
        buffer += step.t[i++];
        textEl.textContent = buffer;
        if (i >= step.t.length) {
          clearInterval(timer);
          lastTyped = step.t.length;
          next();
        }
      }, 55);
    } else if (step.e) {
      let n = step.e === "last" ? lastTyped : step.e;
      const timer = setInterval(() => {
        if (n <= 0) {
          clearInterval(timer);
          next();
          return;
        }
        buffer = buffer.slice(0, -1);
        textEl.textContent = buffer;
        n--;
      }, 35);
    }
  }

  setTimeout(next, 600);
}

function scenePhotoMessage(scene) {
  return new Promise(resolve => {
    let resolved = false;

    function done() {
      if (resolved) return;
      resolved = true;
      resolve();
    }

    setTimeout(done, 120000);

    popupImage(scene.src, scene.title, (win) => {
      setTimeout(() => {
        const finish = () => {
          setTimeout(() => {
            if (win && win.closeWindow) win.closeWindow();
            done();
          }, scene.closeAfter || 600);
        };

        if (scene.typed) {
          sayTyped(scene.typed, scene.messageTitle, finish);
        } else {
          say(scene.text, scene.messageTitle, finish);
        }
      }, 1100);
    });
  });
}

function sceneImagePopup(scene) {
  return new Promise(resolve => {
    popupImage(scene.src, scene.title, (win) => {
      if (!win) {
        resolve();
        return;
      }

      if (scene.notice) {
        setTimeout(() => showNotice(scene.notice, { duration: 4000 }), 1200);
      }

      setTimeout(() => {
        if (document.body.contains(win)) win.closeWindow();
        resolve();
      }, scene.duration || 7000);
    });
  });
}

function sceneNotice(lines, duration) {
  showNotice(lines, { duration });
  return wait(duration + 900);
}

function addDesktopIcon({ id, label, left, top, onOpen, instant }) {
  const existing = document.getElementById(id);
  if (existing) return existing;

  const icon = document.createElement("div");
  icon.id = id;
  icon.className = "icon" + (instant ? "" : " arriving");
  icon.innerHTML = `<span class="ico" data-icon="folder"></span><span class="icon-label"></span>`;
  icon.querySelector(".icon-label").textContent = label;
  icon.style.left = left;
  icon.style.top = top;
  document.getElementById("desktop").appendChild(icon);
  paintIcons(icon);

  icon.addEventListener("click", (e) => {
    e.stopPropagation();
    document.querySelectorAll(".icon").forEach(i => i.classList.remove("selected"));
    icon.classList.add("selected");
  });
  icon.addEventListener("dblclick", () => onOpen());

  return icon;
}

function vanishIcon(icon) {
  if (!icon) return;
  icon.classList.add("vanishing");
  setTimeout(() => icon.remove(), 2300);
}

function wallpaperLayer(id, src, seconds, instant) {
  if (document.getElementById(id)) return;
  const layer = document.createElement("div");
  layer.id = id;
  layer.className = "wp-layer";
  layer.style.backgroundImage = `url("${src}")`;
  layer.style.transitionDuration = (instant ? 0 : seconds) + "s";
  document.getElementById("desktop").prepend(layer);
  requestAnimationFrame(() => requestAnimationFrame(() => layer.classList.add("on")));
}

function changeWallpaper() {
  story.flags.wp2 = true;
  saveStory();
  wallpaperLayer("wp-2", WALLPAPER_2, 8, false);
}

function sceneFragment(index) {
  return new Promise(resolve => {
    const frag = FRAGMENTS[index];
    const title = "MVI_023" + (index + 1) + ".AVI";
    const w = frag.width;
    const h = Math.round((w - 10) * 9 / 16) + 27;

    const win = createWindow({
      title,
      width: w,
      height: h,
      extraClass: "video fragment",
      content: `<div class="video-screen"><video class="video-el" playsinline preload="auto"></video></div>`
    });

    const video = win.querySelector(".video-el");
    let done = false;

    function onClosed(e) {
      if (!e.detail.extraClass.includes("fragment") || e.detail.title !== title) return;
      document.removeEventListener("polvere:windowclosed", onClosed);
      resolve();
    }
    document.addEventListener("polvere:windowclosed", onClosed);

    function finish() {
      if (done) return;
      done = true;
      video.pause();
      video.style.visibility = "hidden";
      setTimeout(() => {
        if (document.body.contains(win)) win.closeWindow();
      }, 450);
    }

    video.muted = !SOUND_ON;
    video.style.visibility = "hidden";

    video.addEventListener("loadedmetadata", () => {
      video.currentTime = frag.start;
      setTimeout(() => {
        if (!document.body.contains(win)) return;
        video.style.visibility = "visible";
        video.play().catch(() => {
          video.muted = true;
          video.play().catch(() => {});
        });
      }, FRAGMENT_GAP);
    });

    video.addEventListener("timeupdate", () => {
      if (!video.paused && video.currentTime >= frag.end) finish();
    });
    video.addEventListener("ended", finish);
    video.addEventListener("error", () => {
      if (document.body.contains(win)) win.closeWindow();
    });

    video.src = FRAGMENT_SRC;
  });
}

function preloadImages(list) {
  return Promise.all(list.map(item => new Promise(resolve => {
    const img = new Image();
    img.onload = () => resolve(item);
    img.onerror = () => resolve(null);
    img.src = item.src;
  }))).then(results => results.filter(Boolean));
}

async function sceneFaceEye(ready) {
  if (!ready.length) return;

  const layer = document.createElement("div");
  layer.className = "montage";
  const img = document.createElement("img");
  img.style.opacity = "0";
  layer.appendChild(img);
  document.body.appendChild(layer);

  for (const item of ready) {
    img.style.transition = "none";
    img.style.opacity = "0";
    img.src = item.src;
    await wait(80);
    img.style.transition = "opacity " + item.fadeIn + "ms ease";
    img.style.opacity = "1";
    await wait(item.fadeIn + item.hold);
    img.style.transition = "opacity " + item.fadeOut + "ms ease";
    img.style.opacity = "0";
    await wait(item.fadeOut + 500);
  }

  layer.remove();
}