const services = {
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

const defaultServices = Object.keys(services);

const chats = [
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

let filter = "all";
let selectedId = 1;

function byId(id) {
  return document.getElementById(id);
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

function serviceDot(service) {
  const color = services[service] ? services[service].color : "#a3aaa3";
  return `<span class="service-dot" style="background:${color}"></span>`;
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
  return chats.reduce((total, chat) => total + chat.unread, 0);
}

function countForService(service) {
  return chats.filter((chat) => chat.service === service).length;
}

function setFilter(nextFilter) {
  filter = nextFilter;
  render();
}

function renderFilterChips() {
  const keys = ["all", "unread", ...Object.keys(services)];
  byId("filters").innerHTML = keys.map((key) => (
    `<button type="button" class="filter canva-button ${filter === key ? "active" : ""}" data-filter="${escapeHtml(key)}" aria-pressed="${filter === key}">${escapeHtml(filterLabel(key))}</button>`
  )).join("");
}

function renderServiceNav() {
  byId("service-navigation").innerHTML = Object.keys(services).map((service) => {
    const removeButton = defaultServices.includes(service)
      ? ""
      : `<button type="button" class="service-remove canva-button" data-remove="${escapeHtml(service)}" aria-label="Remove ${escapeHtml(service)} channel" title="Remove ${escapeHtml(service)}"><i data-lucide="x"></i></button>`;
    return `<div class="service-row"><button type="button" class="service-item canva-button" data-filter="${escapeHtml(service)}">${serviceDot(service)}<span>${escapeHtml(service)}</span><span class="count">${countForService(service)}</span></button>${removeButton}</div>`;
  }).join("");
}

function renderConversationList() {
  const shown = visibleChats();
  byId("result-count").textContent = `${shown.length} ${shown.length === 1 ? "chat" : "chats"}`;
  byId("conversation-list").innerHTML = shown.length
    ? shown.map((chat) => (
      `<button type="button" class="conversation canva-card ${chat.id === selectedId ? "selected" : ""} ${chat.unread ? "unread" : ""}" data-id="${chat.id}" aria-label="Open conversation with ${escapeHtml(chat.name)}"><span class="avatar" style="background:${chat.color}">${escapeHtml(chat.initials)}</span><span class="conversation-main"><span class="conversation-top"><span class="conversation-name">${escapeHtml(chat.name)}</span><span class="time">${escapeHtml(chat.time)}</span></span><span class="conversation-bottom"><span class="preview">${escapeHtml(chat.preview)}</span>${chat.unread ? `<span class="unread-count">${chat.unread}</span>` : ""}</span><span class="service-badge">${serviceDot(chat.service)}${escapeHtml(chat.service)}</span></span></button>`
    )).join("")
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
}

function removeService(name) {
  delete services[name];
  if (filter === name) filter = "all";
  render();
}

function selectChat(id) {
  const chat = findChat(id);
  if (!chat) return;
  selectedId = id;
  chat.unread = 0;
  byId("draft").value = "";
  byId("app").classList.add("show-thread");
  render();
}

function toggleRead() {
  const chat = findChat(selectedId);
  if (!chat) return;
  chat.unread = chat.unread ? 0 : 1;
  render();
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
  render();
  const thread = byId("thread-body");
  thread.scrollTop = thread.scrollHeight;
}

function onListClick(event) {
  const filterButton = event.target.closest("[data-filter]");
  if (filterButton) {
    setFilter(filterButton.dataset.filter);
    return;
  }
  const removeButton = event.target.closest("[data-remove]");
  if (removeButton) removeService(removeButton.dataset.remove);
}

function bindStaticControls() {
  byId("filters").addEventListener("click", onListClick);
  byId("service-navigation").addEventListener("click", onListClick);
  byId("conversation-list").addEventListener("click", (event) => {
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

bindStaticControls();
render();
