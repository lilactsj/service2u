(function () {
  const screens = {
    dashboard: { label: "Dashboard", url: "../files%20(2)/service2u-dashboard.html" },
    postJob: { label: "Post a Job", url: "../files%20(2)/service2u-post-job.html" },
    bidReview: { label: "Review Bids", url: "../files%20(1)/service2u-bid-review.html" },
    smartMatch: { label: "Smart Match", url: "../files/service2u-smart-match.html" },
    payment: { label: "Booking Payment", url: "../files%20(1)/service2u-booking-payment.html" },
    messages: { label: "Messages", url: "../files%20(1)/service2u-messages.html" },
    provider: { label: "Provider Dashboard", url: "../files%20(1)/service2u-provider-dashboard.html" },
    admin: { label: "Admin", url: "../files%20(1)/service2u-admin.html" },
    feature: { label: "Feature Request", url: "../files/service2u-feature-request.html" }
  };

  const rootScreens = {
    dashboard: { label: "Dashboard", url: "files%20(2)/service2u-dashboard.html" },
    postJob: { label: "Post a Job", url: "files%20(2)/service2u-post-job.html" },
    bidReview: { label: "Review Bids", url: "files%20(1)/service2u-bid-review.html" },
    smartMatch: { label: "Smart Match", url: "files/service2u-smart-match.html" },
    payment: { label: "Booking Payment", url: "files%20(1)/service2u-booking-payment.html" },
    messages: { label: "Messages", url: "files%20(1)/service2u-messages.html" },
    provider: { label: "Provider Dashboard", url: "files%20(1)/service2u-provider-dashboard.html" },
    admin: { label: "Admin", url: "files%20(1)/service2u-admin.html" },
    feature: { label: "Feature Request", url: "files/service2u-feature-request.html" }
  };

  const isRoot = /\/index\.html$/.test(location.pathname) || location.pathname.endsWith("/");
  const nav = isRoot ? rootScreens : screens;
  const cacheVersion = "interactive-8";
  const roleHomes = {
    client: "dashboard",
    provider: "provider",
    admin: "admin"
  };

  function fresh(url) {
    return `${url}${url.includes("?") ? "&" : "?"}proto=${cacheVersion}`;
  }

  function go(key, message) {
    const target = nav[key];
    if (!target) return;
    if (message) sessionStorage.setItem("protoToast", message);
    location.href = fresh(target.url);
  }

  function toast(message) {
    let el = document.querySelector(".proto-toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "proto-toast";
      document.body.appendChild(el);
    }
    el.textContent = message;
    el.classList.add("show");
    window.clearTimeout(toast.timer);
    toast.timer = window.setTimeout(() => el.classList.remove("show"), 2600);
  }

  function textOf(el) {
    return (el.textContent || "").replace(/\s+/g, " ").trim();
  }

  function currentKey() {
    const path = decodeURIComponent(location.pathname);
    if (path.includes("post-job")) return "postJob";
    if (path.includes("bid-review")) return "bidReview";
    if (path.includes("smart-match")) return "smartMatch";
    if (path.includes("booking-payment")) return "payment";
    if (path.includes("messages")) return "messages";
    if (path.includes("provider-dashboard")) return "provider";
    if (path.includes("admin")) return "admin";
    if (path.includes("feature-request")) return "feature";
    return "dashboard";
  }

  function currentRole() {
    const key = currentKey();
    if (key === "provider") return "provider";
    if (key === "admin") return "admin";
    return localStorage.getItem("protoRole") || "client";
  }

  function setRole(role) {
    localStorage.setItem("protoRole", role);
    go(roleHomes[role] || "dashboard", `Now playing as ${role}.`);
  }

  function addToolbar() {
    if (document.querySelector(".proto-toolbar")) return;
    const toolbar = document.createElement("div");
    toolbar.className = "proto-toolbar";

    const home = document.createElement("a");
    home.className = "proto-home";
    home.href = isRoot ? "index.html" : "../index.html";
    home.textContent = "App";

    const roleGroup = document.createElement("div");
    roleGroup.className = "proto-role";
    roleGroup.setAttribute("aria-label", "Play as role");
    [
      ["client", "Client"],
      ["provider", "Provider"],
      ["admin", "Admin"]
    ].forEach(([role, label]) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = label;
      button.classList.toggle("active", currentRole() === role);
      button.addEventListener("click", () => setRole(role));
      roleGroup.appendChild(button);
    });

    const select = document.createElement("select");
    select.setAttribute("aria-label", "Jump to prototype screen");
    Object.entries(nav).forEach(([key, screen]) => {
      const option = document.createElement("option");
      option.value = key;
      option.textContent = screen.label;
      option.selected = key === currentKey();
      select.appendChild(option);
    });
    select.addEventListener("change", () => go(select.value));

    const notes = document.createElement("button");
    notes.type = "button";
    notes.textContent = "Notes";
    notes.addEventListener("click", toggleNotes);

    toolbar.append(home, roleGroup, select, notes);
    document.body.appendChild(toolbar);
  }

  function addNotesPanel() {
    if (document.querySelector(".proto-note")) return;
    const panel = document.createElement("section");
    panel.className = "proto-note";
    panel.hidden = true;
    panel.innerHTML = `
      <header>
        <strong>Design notes</strong>
        <button type="button" data-proto-close>Close</button>
      </header>
      <textarea placeholder="Write layout, copy, interaction, or visual notes for this screen..."></textarea>
      <footer>Saved in this browser for the current prototype screen.</footer>
    `;
    const textarea = panel.querySelector("textarea");
    const key = `protoNotes:${currentKey()}`;
    textarea.value = localStorage.getItem(key) || "";
    textarea.addEventListener("input", () => localStorage.setItem(key, textarea.value));
    panel.querySelector("[data-proto-close]").addEventListener("click", () => {
      panel.hidden = true;
    });
    document.body.appendChild(panel);
  }

  function toggleNotes() {
    addNotesPanel();
    const panel = document.querySelector(".proto-note");
    panel.hidden = !panel.hidden;
    if (!panel.hidden) panel.querySelector("textarea").focus();
  }

  function sendMessage() {
    const textarea = document.querySelector(".composer textarea");
    const thread = document.querySelector(".chat-thread, .messages");
    if (!textarea || !thread || !textarea.value.trim()) {
      toast("Type a message first.");
      return;
    }

    const message = document.createElement("div");
    message.className = thread.classList.contains("messages") ? "msg me" : "message sent";
    message.innerHTML = `
      <div class="msg-content">
        <div class="msg-bubble"></div>
        <div class="msg-meta">Just now · sent</div>
      </div>
    `;
    message.querySelector(".msg-bubble").textContent = textarea.value.trim();
    thread.appendChild(message);
    textarea.value = "";
    textarea.style.height = "auto";
    thread.scrollTop = thread.scrollHeight;
    toast("Message sent in prototype mode.");
  }

  function fakeSubmit() {
    const title = document.querySelector("input, textarea")?.value || "your idea";
    toast(`Saved "${title.trim() || "your idea"}" to the prototype backlog.`);
  }

  function bindPrototypeActions() {
    document.addEventListener("click", (event) => {
      const target = event.target.closest("a, button, .job-card, .msg-item, .slot-card, .provider-card, .feature-card, .upvote");
      if (!target || target.closest(".proto-toolbar, .proto-note")) return;

      const label = textOf(target);
      const href = target.getAttribute("href");

      if (target.classList.contains("send-btn")) {
        event.preventDefault();
        sendMessage();
        return;
      }

      if (target.classList.contains("pay-button")) {
        event.preventDefault();
        go("dashboard", "Booking confirmed. The dashboard is updated for this prototype session.");
        return;
      }

      if (target.classList.contains("upvote")) {
        event.preventDefault();
        target.classList.toggle("voted");
        const count = target.querySelector("strong");
        if (count) {
          const current = parseInt(count.textContent, 10) || 0;
          count.textContent = String(current + (target.classList.contains("voted") ? 1 : -1));
        }
        toast("Vote updated.");
        return;
      }

      if (target.matches(".slot-card, .slot-cta") || label.includes("Choose this slot")) {
        document.querySelectorAll(".slot-card").forEach((card) => card.classList.remove("selected"));
        target.closest(".slot-card")?.classList.add("selected");
        toast("Slot selected. Continue to payment when ready.");
        return;
      }

      if (label.includes("Post a new job") || label === "Post a Job" || label.includes("Post a job")) {
        event.preventDefault();
        go("postJob");
        return;
      }

      if (label.includes("Continue to schedule")) {
        event.preventDefault();
        go("bidReview", "Job details saved. Review provider bids next.");
        return;
      }

      if (label.includes("Review bids") || label.includes("See all")) {
        event.preventDefault();
        go("bidReview");
        return;
      }

      if (target.classList.contains("job-card") && label.includes("Bidding open")) {
        event.preventDefault();
        go("bidReview");
        return;
      }

      if (target.classList.contains("job-card") && label.includes("Confirmed")) {
        event.preventDefault();
        go("messages");
        return;
      }

      if (target.classList.contains("msg-item")) {
        event.preventDefault();
        go("messages");
        return;
      }

      if (label.includes("Choose Maia") || label.includes("Choose Sparkle") || label.includes("Choose Tidy") || label.includes("Compare all")) {
        event.preventDefault();
        go("smartMatch", "Provider choice saved. Smart Match is showing suggested booking slots.");
        return;
      }

      if (label.includes("Continue to payment")) {
        event.preventDefault();
        go("payment", "Slot reserved for 10 minutes in prototype mode.");
        return;
      }

      if (label === "Message" || label.includes("Messages")) {
        event.preventDefault();
        go("messages");
        return;
      }

      if (label.includes("Back to dashboard") || label === "Dashboard") {
        event.preventDefault();
        go("dashboard");
        return;
      }

      if (label.includes("View all jobs") || label.includes("Place bid")) {
        event.preventDefault();
        toast(label.includes("Place bid") ? "Bid placed in prototype mode." : "Showing all matching jobs in this static prototype.");
        return;
      }

      if (label.includes("Export report") || label.includes("Configure") || label.includes("Review now") || label.includes("Process all") || label.includes("Invite")) {
        event.preventDefault();
        toast("Admin action simulated.");
        return;
      }

      if (label.includes("Submit") && currentKey() === "feature") {
        event.preventDefault();
        fakeSubmit();
        return;
      }

      if (href === "#") {
        event.preventDefault();
        toast("Prototype placeholder. We can wire this to a specific screen next.");
      }
    }, true);
  }

  function applySavedToast() {
    const message = sessionStorage.getItem("protoToast");
    if (!message) return;
    sessionStorage.removeItem("protoToast");
    window.setTimeout(() => toast(message), 250);
  }

  addToolbar();
  addNotesPanel();
  bindPrototypeActions();
  applySavedToast();
})();
