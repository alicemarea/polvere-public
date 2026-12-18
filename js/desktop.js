paintIcons(document);

document.getElementById("clock").textContent = "Sat 24 Sep, 23:47";

const positions = {
  archive:  { left: 14, top: 12 }
};

const apps = {
  computer: { title: "Computer", icon: "computer", content: "<p>Nothing here yet.</p>" }
};

document.querySelectorAll("#desktop .icon").forEach(icon => {
  const key = icon.dataset.open;
  const position = positions[key];

  if (position) {
    Object.entries(position).forEach(([side, value]) => {
      icon.style[side] = value + "px";
    });
  }

  icon.addEventListener("click", (e) => {
    e.stopPropagation();
    document.querySelectorAll("#desktop .icon").forEach(i => {
      i.classList.remove("selected");
    });
    icon.classList.add("selected");
  });

  icon.addEventListener("dblclick", () => {
    if (key === "archive") {
      openExplorer();
    } else if (apps[key]) {
      createWindow(apps[key]);
    }

    if (typeof Story !== "undefined") {
      Story.noteOpen();
    }
  });
});

document.getElementById("desktop").addEventListener("mousedown", (e) => {
  if (e.target.id === "desktop") {
    document.querySelectorAll(".icon").forEach(i => i.classList.remove("selected"));
  }
});

function panelMenu(buttonId, items) {
  const button = document.getElementById(buttonId);
  if (!button) return;
  button.addEventListener("click", () => {
    if (button.classList.contains("open")) {
      closeMenus();
    } else {
      openMenu(button, items);
    }
  });
  button.addEventListener("mouseenter", () => {
    if (document.querySelector(".panel-btn.open") && !button.classList.contains("open")) {
      openMenu(button, items);
    }
  });
}

panelMenu("menu-apps", APPS_MENU);
panelMenu("menu-computer", COMPUTER_MENU);

let hiddenByShowDesktop = [];

document.getElementById("show-desktop").addEventListener("click", () => {
  if (hiddenByShowDesktop.length) {
    hiddenByShowDesktop.forEach(w => {
      if (document.body.contains(w)) w.style.display = "flex";
    });
    hiddenByShowDesktop = [];
    return;
  }
  hiddenByShowDesktop = Array.from(document.querySelectorAll(".window")).filter(w => w.style.display !== "none");
  hiddenByShowDesktop.forEach(w => { w.style.display = "none"; });
  document.querySelectorAll(".task-btn").forEach(b => b.classList.remove("active"));
});

document.getElementById("trash-btn").addEventListener("click", () => {
  if (typeof Story !== "undefined") Story.noteOpen();

  if (typeof openTrash === "function") {
    openTrash();
  } else {
    createWindow({
      title: "Wastebasket",
      icon: "trash",
      content: "<p>The wastebasket is full.</p>"
    });
  }
});
