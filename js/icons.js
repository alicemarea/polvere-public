const ICON_SVG = {
  foot: `<svg viewBox="0 0 16 16"><g fill="#253137"><ellipse cx="9" cy="11" rx="4.5" ry="4"/><ellipse cx="3.5" cy="7" rx="1.6" ry="2"/><ellipse cx="6.5" cy="3.5" rx="1.6" ry="2.2"/><ellipse cx="10.5" cy="3" rx="1.5" ry="2"/><ellipse cx="13.5" cy="5.5" rx="1.3" ry="1.8"/></g></svg>`,
  globe: `<svg viewBox="0 0 22 22"><defs><radialGradient id="g" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#6fb3ea"/><stop offset=".6" stop-color="#1f5fb0"/><stop offset="1" stop-color="#0b2f6b"/></radialGradient></defs><circle cx="11" cy="11" r="10" fill="url(#g)"/><path d="M4 9c3-4 8-3 10 0s0 6-4 7-8-3-6-7z" fill="#1c4a8f" opacity=".6"/></svg>`,
  mail: `<svg viewBox="0 0 22 22"><circle cx="11" cy="11" r="10" fill="#111"/><circle cx="11" cy="11" r="8" fill="#e5b92f"/><rect x="6" y="7" width="10" height="8" fill="#f4f0e0" stroke="#7a5a10"/></svg>`,
  help: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="#fff" stroke-width="5"/><circle cx="12" cy="12" r="9" fill="none" stroke="#d94a3a" stroke-width="5" stroke-dasharray="7.1 7.1" stroke-dashoffset="3.5"/><circle cx="12" cy="12" r="11.5" fill="none" stroke="#888"/></svg>`,
  speaker: `<svg viewBox="0 0 16 16"><path d="M2 6h3l4-3v10l-4-3H2z" fill="#444"/><path d="M11 5c1.5 1.5 1.5 4.5 0 6M13 3c3 3 3 7 0 10" stroke="#444" fill="none" stroke-width="1.2"/></svg>`,
  showdesktop: `<svg viewBox="0 0 20 16"><rect x="2" y="2" width="16" height="12" fill="#d8d0b8" stroke="#7a7058"/><rect x="2" y="2" width="16" height="3" fill="#8a6f4a"/></svg>`,
  trash: `<svg viewBox="0 0 24 28"><defs><linearGradient id="t" x1="0" x2="1"><stop offset="0" stop-color="#2d86bd"/><stop offset=".5" stop-color="#5db3e0"/><stop offset="1" stop-color="#1f6ea0"/></linearGradient></defs><path d="M3 7l2 17c0 2 3 3 7 3s7-1 7-3l2-17z" fill="url(#t)" stroke="#17567f"/><ellipse cx="12" cy="7" rx="9" ry="3" fill="#9fd0ee" stroke="#17567f"/><ellipse cx="12" cy="7" rx="6.5" ry="1.8" fill="#2a6f9c"/></svg>`,
  folder: `<svg viewBox="0 0 48 48"><defs><linearGradient id="f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d4d4c0"/><stop offset="1" stop-color="#8f8f78"/></linearGradient></defs><path d="M3 11h15l4 4h23v28H3z" fill="#b0b09a" stroke="#4e4e40"/><path d="M3 18h42v25H3z" fill="url(#f)" stroke="#4e4e40"/></svg>`,
  page: `<svg viewBox="0 0 48 48"><path d="M10 4h20l9 9v31H10z" fill="#fff" stroke="#55554a"/><path d="M30 4v9h9" fill="#dcdcd0" stroke="#55554a"/><path d="M15 22h19M15 28h19M15 34h19" stroke="#b5b5a8"/></svg>`,
  computer: `<svg viewBox="0 0 48 48"><rect x="6" y="6" width="36" height="26" rx="2" fill="#c9c9c2" stroke="#55554a"/><rect x="9" y="9" width="30" height="20" fill="#2f6fb5"/><rect x="18" y="33" width="12" height="5" fill="#a9a9a0"/><rect x="12" y="38" width="24" height="4" rx="1" fill="#c9c9c2" stroke="#55554a"/></svg>`,
  min: `<svg viewBox="0 0 14 14"><rect x="3" y="9" width="8" height="2" fill="#fff"/></svg>`,
  max: `<svg viewBox="0 0 14 14"><rect x="2.5" y="2.5" width="9" height="9" fill="none" stroke="#fff" stroke-width="1.6"/></svg>`,
  close: `<svg viewBox="0 0 14 14"><path d="M3 3L11 11M11 3L3 11" stroke="#fff" stroke-width="1.8" fill="none"/></svg>`
};

function iconUrl(name) {
  const svg = ICON_SVG[name];
  if (!svg) return "";
  const full = svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ');
  return `url("data:image/svg+xml,${encodeURIComponent(full)}")`;
}

function paintIcons(root) {
  const targets = Array.from(root.querySelectorAll("[data-icon]"));
  if (root.dataset && root.dataset.icon) targets.push(root);
  targets.forEach(el => {
    const url = iconUrl(el.dataset.icon);
    if (url) el.style.backgroundImage = url;
  });
}
Object.assign(ICON_SVG, {
  "dialog-error": `<svg viewBox="0 0 48 48"><defs><radialGradient id="e" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#f08a7a"/><stop offset="1" stop-color="#b3281a"/></radialGradient></defs><circle cx="24" cy="24" r="20" fill="url(#e)" stroke="#7d1a10" stroke-width="1.5"/><path d="M16 16L32 32M32 16L16 32" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`,
  "dialog-info": `<svg viewBox="0 0 48 48"><defs><radialGradient id="i" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#8fbbec"/><stop offset="1" stop-color="#2a5ea8"/></radialGradient></defs><circle cx="24" cy="24" r="20" fill="url(#i)" stroke="#1c3f78" stroke-width="1.5"/><circle cx="24" cy="14.5" r="3" fill="#fff"/><rect x="21" y="20" width="6" height="15" rx="1" fill="#fff"/></svg>`,
  "dialog-warning": `<svg viewBox="0 0 48 48"><path d="M24 5L45 41H3z" fill="#f2c230" stroke="#8a6a08" stroke-width="2" stroke-linejoin="round"/><rect x="22" y="17" width="4" height="13" fill="#3a2e05"/><circle cx="24" cy="35" r="2.4" fill="#3a2e05"/></svg>`,
  "dialog-question": `<svg viewBox="0 0 48 48"><defs><radialGradient id="q" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#8fbbec"/><stop offset="1" stop-color="#2a5ea8"/></radialGradient></defs><circle cx="24" cy="24" r="20" fill="url(#q)" stroke="#1c3f78" stroke-width="1.5"/><path d="M17 18c0-4 3-7 7-7s7 3 7 6c0 5-7 5-7 10" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><circle cx="24" cy="36" r="2.8" fill="#fff"/></svg>`
});
Object.assign(ICON_SVG, {
  avatar: `<svg viewBox="0 0 48 48"><rect x="2" y="2" width="44" height="44" fill="#d1c0ac" stroke="#7a654c"/><circle cx="24" cy="18" r="8" fill="#efdfcd" stroke="#7a654c"/><path d="M8 44c0-10 7-15 16-15s16 5 16 15z" fill="#efdfcd" stroke="#7a654c"/></svg>`
});