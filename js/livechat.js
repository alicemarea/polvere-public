function sceneChat() {
  return new Promise(resolve => {
    const cfg = COPY.liveChat;

    const win = createWindow({
      title: cfg.title,
      width: 340,
      height: 300,
      extraClass: "chat livechat",
      at: "bottom-left",
      content: `
        <div class="menubar">
          <span>Conversation</span><span>Edit</span><span>Options</span><span>Send To</span><span>Help</span>
        </div>
        <div class="chat-log"></div>
        <div class="chat-input-bar">
          <input class="chat-input" type="text" autocomplete="off" disabled>
        </div>
        <div class="statusbar"></div>
      `
    });

    const log = win.querySelector(".chat-log");
    const input = win.querySelector(".chat-input");
    const status = win.querySelector(".statusbar");
    let replyResolve = null;
    let finished = false;

    function alive() {
      return document.body.contains(win);
    }

    function end() {
      if (finished) return;
      finished = true;
      resolve();
    }

    function onClosed(e) {
      if (!e.detail.extraClass.includes("livechat")) return;
      document.removeEventListener("polvere:windowclosed", onClosed);
      story.flags.chatClosed = true;
      saveStory();
      end();
    }
    document.addEventListener("polvere:windowclosed", onClosed);

    function pause(ms) {
      return new Promise(r => setTimeout(r, ms));
    }

    async function martaSays(text, typing) {
      status.textContent = cfg.typing;
      await pause(typing);
      if (!alive()) return;
      status.textContent = cfg.online;
      const seenEl = addChatLine(log, "them", cfg.them, text, nowTime(), null);
      setTimeout(() => {
        seenEl.textContent = SEEN_LABEL + " " + nowTime();
      }, 900);
    }

    async function waitReply(ms) {
      const sent = await new Promise(r => {
        input.disabled = false;
        input.focus();
        replyResolve = r;
        setTimeout(() => {
          if (replyResolve === r) {
            replyResolve = null;
            input.disabled = true;
            r(false);
          }
        }, ms);
      });
      if (sent) await pause(1400);
    }

    input.addEventListener("keydown", (e) => {
      const text = input.value.trim();
      if (e.key !== "Enter" || !text || !replyResolve) return;
      addChatLine(log, "me", cfg.me, text, nowTime(), null);
      input.value = "";
      input.disabled = true;
      const done = replyResolve;
      replyResolve = null;
      done(true);
    });

    async function run() {
      status.textContent = cfg.online;
      await pause(1200);

      for (const step of cfg.steps) {
        if (!alive()) return;

        if (step.marta) {
          await martaSays(step.marta, step.typing || 1200);
          await pause(step.after || 700);
        } else if (step.reply) {
          await waitReply(step.reply);
        } else if (step.lock) {
          input.disabled = true;
          input.classList.add("locked");
        } else if (step.pause) {
          await pause(step.pause);
        } else if (step.system) {
          const line = document.createElement("div");
          line.className = "chat-system";
          line.textContent = step.system;
          log.appendChild(line);
          log.scrollTop = log.scrollHeight;
        }
      }

      if (!alive()) return;
      status.textContent = cfg.typing;
      story.flags.chatDone = true;
      saveStory();
      setTimeout(() => {
        if (alive()) win.closeWindow();
      }, 8000);
    }

    run();
  });
}