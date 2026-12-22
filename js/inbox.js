const INBOX_TOTAL = 8214;
const INBOX_ROW = 22;
const INBOX_SPAN = 330;
const INBOX_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const INBOX_FRIENDS = ["marta", "dario", "luca", "sara", "mum"];
const INBOX_CASUAL = [
  "Re: tonight?", "photos from saturday", "are you coming?", "call me", "lol look at this",
  "re: sorry i'm late", "happy birthday!!", "notes for tuesday", "did you see this?", "where are you?"
];
const INBOX_BULK = [
  { from: "newsletter", subject: "Your weekly digest is ready" },
  { from: "no-reply", subject: "Your password was changed" },
  { from: "ebay", subject: "You have been outbid" },
  { from: "msn alerts", subject: "New photos available" },
  { from: "fwd", subject: "FW: FW: you have to read this" },
  { from: "no-reply", subject: "Delivery Status Notification (Failure)" },
  { from: "shop", subject: "Last chance: 50% off everything" },
  { from: "fwd", subject: "Chain letter: send this to 10 people" },
  { from: "newsletter", subject: "Win a free ringtone!!!" },
  { from: "school", subject: "Schedule update for next week" },
  { from: "no-reply", subject: "Please confirm your subscription" }
];

function seeded(seed) {
  let a = (seed + 0x6D2B79F5) | 0;
  a = Math.imul(a ^ (a >>> 15), a | 1);
  a ^= a + Math.imul(a ^ (a >>> 7), a | 61);
  return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
}

function inboxRow(i) {
  const top = COPY.inboxTop;
  if (i < top.length) return top[i];

  const dayOffset = Math.floor((i - top.length) * INBOX_SPAN / INBOX_TOTAL);
  const d = new Date(2005, 8, 25 - dayOffset);
  const date = d.getDate() + " " + INBOX_MONTHS[d.getMonth()] + " " + d.getFullYear();

  if (seeded(i * 5) < 0.22) {
    const from = INBOX_FRIENDS[Math.floor(seeded(i * 5 + 1) * INBOX_FRIENDS.length)];
    const subject = INBOX_CASUAL[Math.floor(seeded(i * 5 + 2) * INBOX_CASUAL.length)];
    return { from, subject, date };
  }

  const bulk = INBOX_BULK[Math.floor(seeded(i * 5 + 3) * INBOX_BULK.length)];
  return { from: bulk.from, subject: bulk.subject, date };
}

function openMail() {
  const existing = document.querySelector(".window.mailview");
  if (existing) {
    existing.style.display = "flex";
    existing.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    return existing;
  }

  const mail = COPY.mail;
  story.flags.mailOpened = true;
  saveStory();

  const win = createWindow({
    title: mail.subject,
    width: 540,
    height: 500,
    extraClass: "mailview",
    icon: "page",
    content: `
      <div class="menubar">
        <span><u>F</u>ile</span><span><u>E</u>dit</span><span><u>V</u>iew</span><span><u>M</u>essage</span><span><u>H</u>elp</span>
      </div>
      <div class="mail-head"></div>
      <div class="mail-attach"></div>
      <div class="mail-body"></div>
    `
  });

  const head = win.querySelector(".mail-head");
  [["From", mail.from], ["To", mail.to], ["Date", mail.date], ["Subject", mail.subject]].forEach(pair => {
    const line = document.createElement("div");
    const label = document.createElement("b");
    label.textContent = pair[0] + ": ";
    line.appendChild(label);
    line.appendChild(document.createTextNode(pair[1]));
    head.appendChild(line);
  });

  const attach = win.querySelector(".mail-attach");
  mail.attachments.forEach(item => {
    const box = document.createElement("div");
    box.className = "attach";

    const img = document.createElement("img");
    img.alt = "";

    const caption = document.createElement("span");
    caption.textContent = item.name;

    const base = item.name.replace(/\.[^.]+$/, "");
    const candidates = [];
    ["assets/images/photos/", "assets/images/"].forEach(dir => {
      ["jpg", "png", "jpeg", "JPG", "PNG"].forEach(ext => candidates.push(dir + base + "." + ext));
    });
    let tried = 0;
    img.addEventListener("error", () => {
      tried++;
      if (tried < candidates.length) {
        img.src = candidates[tried];
      } else {
        img.remove();
        box.classList.add("missing");
        caption.textContent = item.name + " (file not found)";
        console.warn("POLVERE: attachment not found: " + item.name);
      }
    });
    img.src = candidates[0];

    box.append(img, caption);
    box.addEventListener("click", () => {
      if (!box.classList.contains("missing")) popupImage(img.src, item.name, () => {});
    });
    attach.appendChild(box);
  });

  const bodyEl = win.querySelector(".mail-body");
  setTimeout(() => {
    if (document.body.contains(bodyEl)) typeText(bodyEl, mail.body, 60);
  }, 1500);

  return win;
}

function openInbox() {
  const existing = document.querySelector(".window.inbox");
  if (existing) {
    existing.style.display = "flex";
    existing.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
    return existing;
  }

  const total = INBOX_TOTAL.toLocaleString("en-US");

  const win = createWindow({
    title: "Inbox - Mail",
    width: 760,
    height: 470,
    extraClass: "inbox",
    icon: "page",
    content: `
      <div class="menubar">
        <span><u>F</u>ile</span><span><u>E</u>dit</span><span><u>V</u>iew</span><span><u>F</u>older</span><span><u>M</u>essage</span><span><u>S</u>earch</span><span><u>H</u>elp</span>
      </div>
      <div class="toolbar">
        <button>Send / Receive</button><button>Reply</button><button>Reply All</button><button>Forward</button><button>Delete</button>
      </div>
      <div class="inbox-split">
        <div class="inbox-folders">
          <div class="fold selected">Inbox (${total})</div>
          <div class="fold">Drafts</div>
          <div class="fold">Outbox</div>
          <div class="fold">Sent (0)</div>
          <div class="fold">Trash</div>
        </div>
        <div class="inbox-list">
          <div class="inbox-head"><span class="c-from">From</span><span class="c-subject">Subject</span><span class="c-date">Date</span></div>
          <div class="inbox-body" tabindex="0"><div class="inbox-space"></div><div class="inbox-rows"></div></div>
        </div>
      </div>
      <div class="statusbar"></div>
    `
  });

  const body = win.querySelector(".inbox-body");
  const space = win.querySelector(".inbox-space");
  const rows = win.querySelector(".inbox-rows");
  const status = win.querySelector(".statusbar");
  let selected = -1;

  space.style.height = INBOX_TOTAL * INBOX_ROW + "px";
  status.textContent = total + " unread, " + total + " total";

  function denied() {
    showMessage(COPY.inboxError, null, { icon: "error", title: "Error" });
  }

  function openRow(index) {
    if (inboxRow(index).open) openMail();
    else denied();
  }

  win.querySelectorAll(".toolbar button").forEach(b => b.addEventListener("click", denied));

  function render() {
    const start = Math.max(0, Math.floor(body.scrollTop / INBOX_ROW) - 3);
    const count = Math.ceil(body.clientHeight / INBOX_ROW) + 8;
    const end = Math.min(INBOX_TOTAL, start + count);

    rows.style.transform = "translateY(" + start * INBOX_ROW + "px)";
    rows.innerHTML = "";

    for (let i = start; i < end; i++) {
      const data = inboxRow(i);
      const row = document.createElement("div");
      row.className = "inbox-row unread" + (data.open ? " featured" : "") + (i === selected ? " selected" : "");
      row.dataset.index = i;

      const subject = data.subject + (data.attach ? "   [" + data.attach + " attachments]" : "");

      [["c-from", data.from], ["c-subject", subject], ["c-date", data.date]].forEach(pair => {
        const cell = document.createElement("span");
        cell.className = pair[0];
        cell.textContent = pair[1];
        row.appendChild(cell);
      });

      rows.appendChild(row);
    }
  }

  body.addEventListener("scroll", render);

  rows.addEventListener("click", (e) => {
    const row = e.target.closest(".inbox-row");
    if (!row) return;
    selected = Number(row.dataset.index);
    if (inboxRow(selected).open) {
      openMail();
      return;
    }
    render();
  });

  rows.addEventListener("dblclick", (e) => {
    const row = e.target.closest(".inbox-row");
    if (row) openRow(Number(row.dataset.index));
  });

  body.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && selected >= 0) openRow(selected);
  });

  if (typeof ResizeObserver === "function") {
    new ResizeObserver(render).observe(body);
  }
  requestAnimationFrame(render);

  return win;
}
