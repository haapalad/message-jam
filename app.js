const STORAGE_KEY = "message-jam-state-v1";

const defaultServices = {
  iMessage: { color: "#57a772" },
  SMS: { color: "#92a893" },
  WhatsApp: { color: "#2fc77d" },
  Instagram: { color: "#db6b9e" },
  Messenger: { color: "#658df2" },
};

const availableServices = {
  Telegram: "#45a9d7",
  Signal: "#5874db",
  Discord: "#6975d8",
  Slack: "#ad6caa",
  Email: "#d89d57",
};

const defaultChats = [
  {
    id: 1,
    name: "Maya Chen",
    initials: "MC",
    color: "#e9d9cf",
    service: "iMessage",
    time: "10:42 AM",
    unread: 2,
    preview: "That sounds perfect! See you there ☕",
    messages: [
      { direction: "in", text: "Hey! Are we still on for coffee this weekend?", time: "10:38 AM" },
      { direction: "out", text: "Absolutely. Saturday around 11?", time: "10:40 AM" },
      { direction: "in", text: "That sounds perfect! See you there ☕", time: "10:42 AM" },
    ],
  },
  {
    id: 2,
    name: "Family group",
    initials: "FG",
    color: "#e3e9d1",
    service: "WhatsApp",
    time: "9:18 AM",
    unread: 1,
    preview: "Mom: Sending the photos over now!",
    messages: [
      { direction: "in", text: "Sunday lunch was so lovely ❤️", time: "Yesterday" },
      { direction: "out", text: "It really was. We should do it again soon!", time: "Yesterday" },
      { direction: "in", text: "Mom: Sending the photos over now!", time: "9:18 AM" },
    ],
  },
  {
    id: 3,
    name: "Alex Rivera",
    initials: "AR",
    color: "#dce5f4",
    service: "Instagram",
    time: "Yesterday",
    unread: 0,
    preview: "I found that little bookstore you mentioned",
    messages: [
      { direction: "in", text: "I found that little bookstore you mentioned", time: "Yesterday" },
      { direction: "out", text: "No way! What did you think?", time: "Yesterday" },
    ],
  },
  {
    id: 4,
    name: "Jordan Lee",
    initials: "JL",
    color: "#f3e0d3",
    service: "SMS",
    time: "Yesterday",
    unread: 0,
    preview: "Thanks for the recommendation!",
    messages: [
      { direction: "out", text: "Try the new place on Oak Street!", time: "Yesterday" },
      { direction: "in", text: "Thanks for the recommendation!", time: "Yesterday" },
    ],
  },
  {
    id: 5,
    name: "Sophie Martin",
    initials: "SM",
    color: "#e8dff2",
    service: "Messenger",
    time: "Mon",
    unread: 0,
    preview: "Let’s plan something for next week",
    messages: [
      { direction: "in", text: "Let’s plan something for next week", time: "Monday" },
      { direction: "out", text: "Yes! I’m free Tuesday or Thursday.", time: "Monday" },
    ],
  },
  {
    id: 6,
    name: "Noah Williams",
    initials: "NW",
    color: "#dce9e5",
    service: "WhatsApp",
    time: "Mon",
    unread: 0,
    preview: "Just sent you the playlist ",
    messages: [
      { direction: "out", text: "What was that song you played?", time: "Monday" },
      { direction: "in", text: "Just sent you the playlist ", time: "Monday" },
    ],
  },
];

let services = { ...defaultServices };
let chats = JSON.parse(JSON.stringify(defaultChats));
let filter = "all";
let selectedId = 1;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);
    if (data.services && typeof data.services === "object") {
      services = { ...defaultServices, ...data.services };
    }
    if (Array.isArray(data.chats) && data.chats.length) {
      chats = data.chats;
    }
    if (typeof data.selectedId === "number") selectedId = data.selectedId;
    if (typeof data.filter === "string") filter = data.filter;
  } catch (err) {
    console.warn("Failed to load saved state", err);
  }
}

function saveState() {
  try {
    const data = {
      services,
      chats,
      selectedId,
      filter,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn("Failed to save state", err);
  }
}

function announce(message) {
  const region = byId("live-region");
  if (!region) return;
  region.textContent = "";
  setTimeout(() => { region.textContent = message; }, 50);
}

function byId(id) {
  const el = document.getElementById(id);
  if (!el) console.warn("Missing element:", id);
  return el;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[character]));
}

function findChat(id) {
  return chats.find((chat) => chat.id === id);
}

function serviceColor(service) {
  return services[service] ? services[service].color : "#a3aaa3";
}

function serviceDot(service) {
  return `<span class="service-dot" style="background:${serviceColor(service)}"></span>`;
}

function filterLabel(key) {
  if (key === "all") return "All";
  if (key === "unread") return "Unread";
  return key;
}

function chatMatchesFilter(chat) {
  if (filter === "all") return true;
  if (filter === "unread") return chat.unread > 0;
  return chat.service === filter;
}

function chatSearchText(chat) {
  return [chat.name, chat.service, chat.preview, ...chat.messages.map((message) => message.text)]
    .join(" ")
    .toLowerCase();
}

function visibleChats() {
  const query = byId("search").value.trim().toLowerCase();
  return chats.filter((chat) => chatMatchesFilter(chat) && chatSearchText(chat).includes(query));
}

function unreadTotal() {
  return chats.reduce((total, chat) => total + Math.max(0, Number(chat.unread) || 0), 0);
}

function unreadForService(service) {
  return chats
    .filter((chat) => chat.service === service)
    .reduce((total, chat) => total + Math.max(0, Number(chat.unread) || 0), 0);
}

function countForService(service) {
  return chats.filter((chat) => chat.service === service).length;
}

function setFilter(nextFilter) {
  filter = nextFilter;
  saveState();
  render();
  announce(`Showing ${filterLabel(nextFilter)} conversations`);
}

function renderFilterChips() {
  const keys = ["all", "unread", ...Object.keys(services)];
  byId("filters").innerHTML = keys.map((key) => (
    `<button type="button" class="filter canva-button ${filter === key ? "active" : ""}" data-filter="${escapeHtml(key)}" role="tab" aria-selected="${filter === key}" aria-pressed="${filter === key}">${escapeHtml(filterLabel(key))}</button>`
  )).join("");
}

function renderServiceNav() {
  const defaultKeys = Object.keys(defaultServices);
  byId("service-navigation").innerHTML = Object.keys(services).map((service) => {
    const removeButton = defaultKeys.includes(service)
      ? ""
      : `<button type="button" class="service-remove canva-button" data-remove="${escapeHtml(service)}" aria-label="Remove ${escapeHtml(service)} channel" title="Remove ${escapeHtml(service)}"><i data-lucide="x"></i></button>`;
    const unread = unreadForService(service);
    const badge = unread > 0 ? `<span class="count unread-badge">${unread}</span>` : `<span class="count">${countForService(service)}</span>`;
    const markReadButton = unread > 0
      ? `<button type="button" class="service-mark-read canva-button" data-mark-read="${escapeHtml(service)}" aria-label="Mark all ${escapeHtml(service)} conversations read" title="Mark all ${escapeHtml(service)} read"><i data-lucide="check-check"></i></button>`
      : "";
    return `<div class="service-row"><button type="button" class="service-item canva-button" data-filter="${escapeHtml(service)}">${serviceDot(service)}<span>${escapeHtml(service)}</span>${badge}</button>${markReadButton}${removeButton}</div>`;
  }).join("");
}

function renderConversationList() {
  const shown = visibleChats();
  byId("result-count").textContent = `${shown.length} ${shown.length === 1 ? "chat" : "chats"}`;
  byId("conversation-list").innerHTML = shown.length
    ? shown.map((chat) => {
        const unread = Math.max(0, Number(chat.unread) || 0);
        const markReadButton = unread
          ? `<button type="button" class="mark-read-button canva-button" data-mark-read-chat="${chat.id}" aria-label="Mark conversation with ${escapeHtml(chat.name)} read" title="Mark read"><i data-lucide="check"></i></button>`
          : "";
        return `<div class="conversation-wrap"><button type="button" class="conversation canva-card ${chat.id === selectedId ? "selected" : ""} ${unread ? "unread" : ""}" data-id="${chat.id}" style="--service-color:${serviceColor(chat.service)}" aria-label="Open conversation with ${escapeHtml(chat.name)}"><span class="avatar" style="background:${chat.color}">${escapeHtml(chat.initials)}</span><span class="conversation-main"><span class="conversation-top"><span class="conversation-name">${escapeHtml(chat.name)}</span><span class="time">${escapeHtml(chat.time)}</span></span><span class="conversation-bottom"><span class="preview">${escapeHtml(chat.preview)}</span>${unread ? `<span class="unread-count">${unread}</span>` : ""}</span><span class="service-badge">${serviceDot(chat.service)}${escapeHtml(chat.service)}</span></span></button>${markReadButton}</div>`;
      }).join("")
    : '<div class="empty">No conversations found. Try another search or filter.</div>';
}

function renderMessage(chat, message) {
  const incomingAvatar = message.direction === "in"
    ? `<span class="message-avatar" style="background:${chat.color}">${escapeHtml(chat.initials)}</span>`
    : "";
  return `<div class="message-row ${message.direction === "out" ? "outgoing" : ""}">${incomingAvatar}<div><div class="bubble">${escapeHtml(message.text)}</div><div class="message-time">${escapeHtml(message.time)}</div></div></div>`;
}

function renderThread() {
  const chat = findChat(selectedId);
  if (!chat) return;
  document.querySelector(".thread").style.setProperty("--service-color", serviceColor(chat.service));
  const avatar = byId("header-avatar");
  avatar.style.background = chat.color;
  avatar.textContent = chat.initials;
  byId("header-name").textContent = chat.name;
  byId("header-service").textContent = `Via ${chat.service} · Sample conversation`;
  const readButton = byId("read-button");
  const readLabel = chat.unread ? "Mark conversation read" : "Mark conversation unread";
  readButton.title = chat.unread ? "Mark read" : "Mark unread";
  readButton.setAttribute("aria-label", readLabel);
  byId("thread-body").innerHTML = `<p class="date-divider">CONVERSATION PREVIEW</p>${chat.messages.map((message) => renderMessage(chat, message)).join("")}`;
}

function renderViewState() {
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.classList.toggle("active", button.dataset.view === filter);
  });
}

function refreshIcons() {
  if (window.lucide) lucide.createIcons();
}

function render() {
  renderFilterChips();
  renderServiceNav();
  renderConversationList();
  renderThread();
  byId("nav-unread-count").textContent = String(unreadTotal());
  renderViewState();
  syncSendButton();
  refreshIcons();
}

function openServicePicker() {
  const options = Object.keys(availableServices).filter((name) => !services[name]);
  byId("service-choice").innerHTML = options.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`).join("");
  byId("confirm-service").disabled = options.length === 0;
  byId("service-picker").hidden = false;
  byId("service-choice").focus();
}

function closeServicePicker() {
  byId("service-picker").hidden = true;
}

function addService() {
  const name = byId("service-choice").value;
  if (!availableServices[name] || services[name]) return;
  services[name] = { color: availableServices[name] };
  closeServicePicker();
  setFilter(name);
  saveState();
}

function removeService(name) {
  if (Object.keys(defaultServices).includes(name)) return;
  delete services[name];
  if (filter === name) filter = "all";
  saveState();
  render();
}

function selectChat(id) {
  const chat = findChat(id);
  if (!chat) return;
  selectedId = id;
  chat.unread = 0;
  byId("draft").value = "";
  byId("app").classList.add("show-thread");
  saveState();
  render();
  announce(`Opened conversation with ${chat.name}`);
}

function toggleRead() {
  const chat = findChat(selectedId);
  if (!chat) return;
  const current = Math.max(0, Number(chat.unread) || 0);
  chat.unread = current > 0 ? 0 : 1;
  saveState();
  render();
}

function markChatRead(id) {
  const chat = findChat(id);
  if (!chat || !chat.unread) return;
  chat.unread = 0;
  saveState();
  render();
  announce(`Marked conversation with ${chat.name} as read`);
}

function markServiceRead(service) {
  let changed = false;
  chats.forEach((chat) => {
    if (chat.service === service && chat.unread) {
      chat.unread = 0;
      changed = true;
    }
  });
  if (!changed) return;
  saveState();
  render();
  announce(`Marked all ${service} conversations as read`);
}

function currentTimeLabel() {
  return new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function syncSendButton() {
  const button = byId("send-button");
  const ready = byId("draft").value.trim().length > 0;
  button.disabled = !ready;
  button.classList.toggle("ready", ready);
}

function sendDraft() {
  const text = byId("draft").value.trim();
  const chat = findChat(selectedId);
  if (!text || !chat) return;
  const time = currentTimeLabel();
  chat.messages.push({ direction: "out", text, time });
  chat.preview = text;
  chat.time = time;
  chat.unread = 0;
  byId("draft").value = "";
  saveState();
  render();
  const thread = byId("thread-body");
  thread.scrollTop = thread.scrollHeight;
}

function onListClick(event) {
  const markReadButton = event.target.closest("[data-mark-read]");
  if (markReadButton) {
    markServiceRead(markReadButton.dataset.markRead);
    return;
  }
  const filterButton = event.target.closest("[data-filter]");
  if (filterButton) {
    setFilter(filterButton.dataset.filter);
    return;
  }
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) removeService(removeButton.dataset.remove);
}

function resetDemoData() {
  if (!confirm("Reset all conversations and services to the original sample data?")) return;
  localStorage.removeItem(STORAGE_KEY);
  location.reload();
}

function exportData() {
  const data = { services, chats, selectedId, filter, exportedAt: new Date().toISOString() };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "message-jam-export.json";
  a.click();
  URL.revokeObjectURL(url);
}

function showAbout() {
  alert("Message Jam\n\nA calm sample inbox that brings conversations from different services into one place.\n\nThis is a design prototype. Live accounts are not connected.");
}

function toggleUserMenu(force) {
  const dropdown = byId("user-dropdown");
  const trigger = byId("user-menu-trigger");
  const open = force !== undefined ? force : !dropdown.classList.contains("open");
  dropdown.classList.toggle("open", open);
  trigger.setAttribute("aria-expanded", String(open));
}

function bindUserMenu() {
  const trigger = byId("user-menu-trigger");
  const dropdown = byId("user-dropdown");
  if (!trigger || !dropdown) return;

  trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    toggleUserMenu();
  });

  dropdown.addEventListener("click", (e) => {
    const button = e.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    toggleUserMenu(false);
    switch (action) {
      case "settings":
        alert("Settings will be available in a future version.");
        break;
      case "theme":
        alert("Theme switching will be available in a future version.");
        break;
      case "shortcuts":
        alert("Keyboard shortcuts:\n\nEnter — send message\nEsc — close menus (coming soon)");
        break;
      case "export":
        exportData();
        break;
      case "reset":
        resetDemoData();
        break;
      case "about":
        showAbout();
        break;
      case "feedback":
        alert("Feedback form coming soon.\n\nFor now, this is a local sample prototype.");
        break;
    }
  });

  document.addEventListener("click", () => toggleUserMenu(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") toggleUserMenu(false);
  });
}

function bindStaticControls() {
  byId("filters").addEventListener("click", onListClick);
  byId("service-navigation").addEventListener("click", onListClick);
  byId("conversation-list").addEventListener("click", (event) => {
    const markReadButton = event.target.closest("[data-mark-read-chat]");
    if (markReadButton) {
      markChatRead(Number(markReadButton.dataset.markReadChat));
      return;
    }
    const button = event.target.closest("[data-id]");
    if (button) selectChat(Number(button.dataset.id));
  });
  byId("add-service").addEventListener("click", openServicePicker);
  byId("mobile-add-service").addEventListener("click", openServicePicker);
  byId("cancel-service").addEventListener("click", closeServicePicker);
  byId("confirm-service").addEventListener("click", addService);
  byId("search").addEventListener("input", renderConversationList);
  byId("read-button").addEventListener("click", toggleRead);
  byId("back-button").addEventListener("click", () => byId("app").classList.remove("show-thread"));
  byId("draft").addEventListener("input", syncSendButton);
  byId("draft").addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendDraft();
    }
  });
  byId("send-button").addEventListener("click", sendDraft);
  document.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => setFilter(button.dataset.view));
  });
}

try {
  loadState();
  bindStaticControls();
  bindUserMenu();
  render();
  console.log("Message Jam ready");
} catch (err) {
  console.error("Message Jam failed to start:", err);
}
