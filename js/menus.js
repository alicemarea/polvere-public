function closeMenus() {
  document.querySelectorAll(".gmenu").forEach(m => m.remove());
  document.querySelectorAll(".panel-btn.open, .parent-btn.open").forEach(b => b.classList.remove("open"));
}

function buildMenu(items) {
  const menu = document.createElement("div");
  menu.className = "gmenu";
  let sub = null;

  items.forEach(item => {
    if (item === "-") {
      const sep = document.createElement("div");
      sep.className = "gmenu-sep";
      menu.appendChild(sep);
      return;
    }

    const row = document.createElement("div");
    row.className = "gmenu-item" + (item.disabled ? " disabled" : "");
    row.innerHTML = `<span class="ico" data-icon="${item.icon || ""}"></span><span class="gmenu-label"></span><span class="gmenu-arrow"></span>`;
    row.querySelector(".gmenu-label").textContent = item.label;
    if (item.submenu || item.arrow) row.querySelector(".gmenu-arrow").textContent = "▶";

    row.addEventListener("mouseenter", () => {
      if (sub) {
        sub.remove();
        sub = null;
        menu.querySelectorAll(".gmenu-item.hot").forEach(r => r.classList.remove("hot"));
      }
      if (item.submenu && !item.disabled) {
        sub = buildMenu(item.submenu);
        document.body.appendChild(sub);
        const r = row.getBoundingClientRect();
        sub.style.left = r.right - 2 + "px";
        sub.style.top = r.top - 3 + "px";
        row.classList.add("hot");
        paintIcons(sub);
      }
    });

    row.addEventListener("click", () => {
      if (item.disabled || item.submenu) return;
      closeMenus();
      if (item.action) item.action();
    });

    menu.appendChild(row);
  });

  return menu;
}

function openMenu(anchor, items, options = {}) {
  closeMenus();
  const menu = buildMenu(items);
  document.body.appendChild(menu);

  const r = anchor.getBoundingClientRect();
  menu.style.left = r.left + "px";
  if (options.up) {
    menu.style.bottom = window.innerHeight - r.top + "px";
  } else {
    menu.style.top = r.bottom + "px";
  }

  anchor.classList.add("open");
  paintIcons(menu);
}

document.addEventListener("mousedown", (e) => {
  if (e.target.closest(".gmenu, .panel-btn, .parent-btn")) return;
  closeMenus();
});

const PREFERENCES_MENU = [
  "Assistive Technology Support", "Desktop Background", "File Management", "Font",
  "Keyboard", "Keyboard Shortcuts", "Menus & Toolbars", "Mouse", "Network Proxy",
  "PalmOS Devices", "Preferred Applications", "Remote Desktop", "Removable Storage",
  "Screensaver", "Sessions", "Sound", "Theme", "Windows"
].map(label => ({ label }));

const COMPUTER_MENU = [
  { label: "Home", icon: "folder", action: () => openExplorer() },
  { label: "Desktop" },
  { label: "Disks" },
  { label: "Network" },
  { label: "Recent Documents", disabled: true, arrow: true },
  { label: "Search for Files..." },
  "-",
  { label: "Desktop Preferences", submenu: PREFERENCES_MENU },
  { label: "System Configuration", arrow: true },
  { label: "Take Screenshot..." },
  "-",
  { label: "Lock screen" },
  { label: "Log Out", action: () => location.reload() }
];

const APPS_MENU = [
  { label: "Accessories", submenu: [{ label: "Calculator" }, { label: "Text Editor" }] },
  { label: "Games", submenu: [{ label: "Mines" }, { label: "Solitaire" }] },
  { label: "Graphics", submenu: [{ label: "The GIMP" }] },
  { label: "Internet", submenu: [{ label: "Web Browser" }, { label: "Mail" }] },
  { label: "Office", submenu: [{ label: "Word Processor" }] },
  { label: "Sound & Video", submenu: [{ label: "Music Player" }, { label: "Movie Player" }] },
  { label: "System Tools", submenu: [{ label: "Terminal" }, { label: "File Manager" }] }
];
function openMenuAt(x, y, items) {
  closeMenus();
  const menu = buildMenu(items);
  document.body.appendChild(menu);
  menu.style.left = Math.min(x, window.innerWidth - menu.offsetWidth - 4) + "px";
  menu.style.top = Math.min(y, window.innerHeight - menu.offsetHeight - 4) + "px";
  paintIcons(menu);
};