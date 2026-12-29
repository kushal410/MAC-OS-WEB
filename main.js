// Window manager, dock, menu bar, spotlight, lock screen.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const iconHTML = (app) => (app.svg ? `<div class="app-icon svg">${app.svg}</div>` : `<div class="app-icon" style="background:${app.bg}">${app.icon}</div>`);

const OS = {
  wins: {},
  z: 100,
  focused: null,
  wallIndex: store.get("wall", 0),

  // ---------- Windows ----------
  open(id) {
    const app = APPS[id];
    if (!app) return;
    const existing = this.wins[id];
    if (existing) {
      if (existing.minimized) { existing.el.classList.remove("hidden", "minimizing"); existing.minimized = false; }
      this.focus(id);
      return;
    }
    const ws = $("#workspace").getBoundingClientRect();
    const w = Math.min(app.w, ws.width - 40), h = Math.min(app.h, ws.height - 110);
    const n = Object.keys(this.wins).length;
    const x = Math.max(10, (ws.width - w) / 2 + (n % 6) * 26 - 60), y = Math.max(10, (ws.height - h) / 2 - 40 + (n % 6) * 26);
    const el = document.createElement("div");
    el.className = "window";
    el.dataset.id = id;
    Object.assign(el.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
    el.innerHTML = `<div class="titlebar"><div class="lights"><span class="l-close" title="Close">×</span><span class="l-min" title="Minimise">−</span><span class="l-max" title="Zoom">+</span></div><div class="title">${esc(app.name)}</div></div><div class="win-body"></div>${app.fixed ? "" : ["n", "s", "e", "w", "ne", "nw", "se", "sw"].map((d) => `<div class="rz rz-${d}" data-dir="${d}"></div>`).join("")}`;
    $("#windows").appendChild(el);
    const win = (this.wins[id] = { el, minimized: false, maximized: false });
    win.cleanup = app.render($(".win-body", el), el);
    if (app.fitContent) this.fitToContent(el, ws);
    $(".l-close", el).onclick = (e) => { e.stopPropagation(); this.close(id); };
    $(".l-min", el).onclick = (e) => { e.stopPropagation(); this.minimize(id); };
    $(".l-max", el).onclick = (e) => { e.stopPropagation(); if (!app.fixed) this.maximize(id); };
    $(".titlebar", el).ondblclick = () => !app.fixed && this.maximize(id);
    el.addEventListener("pointerdown", () => this.focus(id), true);
    this.makeDraggable(el, win);
    if (!app.fixed) this.makeResizable(el);
    this.focus(id);
    this.updateDock();
    const dockItem = $(`.dock-item[data-id="${id}"]`);
    if (dockItem) { dockItem.classList.add("bounce"); setTimeout(() => dockItem.classList.remove("bounce"), 1200); }
  },

  // Grow the window to show all of its content (no scrolling), as far as the screen allows,
  // and keep it centred. Re-run once web fonts finish loading since they change text height.
  fitToContent(el, ws) {
    const fit = () => {
      if (window.innerWidth <= 760 || !el.isConnected) return;
      const body = $(".win-body", el), inner = body.firstElementChild;
      const want = inner.scrollHeight + $(".titlebar", el).offsetHeight;
      const room = ws.height - 84; // space between the menu bar and the top of the dock
      const h = Math.min(want, room - 4);
      el.style.height = h + "px";
      el.style.top = Math.max(4, (room - h) / 2) + "px";
    };
    fit();
    document.fonts?.ready.then(fit);
  },

  close(id) {
    const win = this.wins[id];
    if (!win) return;
    if (typeof win.cleanup === "function") win.cleanup();
    win.el.classList.add("closing");
    delete this.wins[id];
    setTimeout(() => win.el.remove(), 180);
    if (this.focused === id) this.focusTop();
    this.updateDock();
  },

  minimize(id) {
    const win = this.wins[id];
    win.el.classList.add("minimizing");
    win.minimized = true;
    setTimeout(() => win.el.classList.add("hidden"), 340);
    this.focusTop();
  },

  maximize(id) {
    const win = this.wins[id], el = win.el;
    el.classList.add("animate");
    if (win.maximized) {
      Object.assign(el.style, win.prev);
    } else {
      win.prev = { left: el.style.left, top: el.style.top, width: el.style.width, height: el.style.height };
      const ws = $("#workspace").getBoundingClientRect();
      Object.assign(el.style, { left: "0px", top: "0px", width: ws.width + "px", height: ws.height - 84 + "px" });
    }
    win.maximized = !win.maximized;
    el.classList.toggle("maximized", win.maximized);
    setTimeout(() => el.classList.remove("animate"), 260);
  },

  focus(id) {
    const win = this.wins[id];
    if (!win) return;
    win.el.style.zIndex = ++this.z;
    this.focused = id;
    $$(".window").forEach((w) => w.classList.toggle("inactive", w.dataset.id !== id));
    $("#mb-app-name").textContent = APPS[id].name;
  },

  focusTop() {
    const open = Object.entries(this.wins).filter(([, w]) => !w.minimized).sort((a, b) => b[1].el.style.zIndex - a[1].el.style.zIndex);
    if (open.length) this.focus(open[0][0]);
    else { this.focused = null; $("#mb-app-name").textContent = "Finder"; }
  },

  makeDraggable(el, win) {
    const bar = $(".titlebar", el);
    bar.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".lights") || window.innerWidth <= 760) return;
      const sx = e.clientX, sy = e.clientY, ox = el.offsetLeft, oy = el.offsetTop;
      if (win.maximized) { win.maximized = false; el.classList.remove("maximized"); }
      const move = (ev) => {
        el.style.left = ox + ev.clientX - sx + "px";
        el.style.top = Math.max(0, oy + ev.clientY - sy) + "px";
      };
      const up = () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); };
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
    });
  },

  // Resize from any edge or corner. Dragging a left/top edge moves the window so the
  // opposite edge stays put; sizes never go below the minimum or above the menu bar.
  makeResizable(el) {
    const MIN_W = 320, MIN_H = 200;
    $$(".rz", el).forEach((h) => h.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      e.preventDefault();
      const dir = h.dataset.dir, win = this.wins[el.dataset.id];
      if (win && win.maximized) { win.maximized = false; el.classList.remove("maximized"); }
      const sx = e.clientX, sy = e.clientY;
      const ox = el.offsetLeft, oy = el.offsetTop, ow = el.offsetWidth, oh = el.offsetHeight;
      document.body.style.cursor = getComputedStyle(h).cursor;
      el.classList.add("resizing");
      const move = (ev) => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        let x = ox, y = oy, w = ow, hgt = oh;
        if (dir.includes("e")) w = Math.max(MIN_W, ow + dx);
        if (dir.includes("s")) hgt = Math.max(MIN_H, oh + dy);
        if (dir.includes("w")) { w = Math.max(MIN_W, ow - dx); x = ox + ow - w; }
        if (dir.includes("n")) {
          hgt = Math.max(MIN_H, oh - dy); y = oy + oh - hgt;
          if (y < 0) { hgt += y; y = 0; }
        }
        Object.assign(el.style, { left: x + "px", top: y + "px", width: w + "px", height: hgt + "px" });
      };
      const up = () => {
        removeEventListener("pointermove", move); removeEventListener("pointerup", up);
        document.body.style.cursor = ""; el.classList.remove("resizing");
      };
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
    }));
  },

  // ---------- Dock ----------
  buildDock() {
    $("#dock-inner").innerHTML = DOCK.map((id) =>
      id === "|" ? '<div class="dock-sep"></div>' :
      `<button class="dock-item" data-id="${id}"><span class="tip">${esc(APPS[id].name)}</span>${iconHTML(APPS[id])}<span class="dot"></span></button>`
    ).join("");
    $$(".dock-item").forEach((b) => (b.onclick = () => {
      const win = this.wins[b.dataset.id];
      if (win && !win.minimized && this.focused === b.dataset.id) this.minimize(b.dataset.id);
      else this.open(b.dataset.id);
    }));
    // Magnification
    const dock = $("#dock-inner"), base = 56, max = 92;
    dock.addEventListener("mousemove", (e) => {
      if (window.innerWidth <= 760) return;
      $$(".dock-item", dock).forEach((it) => {
        const r = it.getBoundingClientRect(), d = Math.abs(e.clientX - (r.left + r.width / 2));
        const s = Math.max(base, max - d * 0.32);
        it.style.width = it.style.height = s + "px";
        it.style.setProperty("--s", s + "px");
      });
    });
    dock.addEventListener("mouseleave", () => $$(".dock-item", dock).forEach((it) => { it.style.width = it.style.height = ""; it.style.removeProperty("--s"); }));
  },

  updateDock() { $$(".dock-item").forEach((b) => b.classList.toggle("running", !!this.wins[b.dataset.id])); },

  // ---------- Desktop icons ----------
  buildDesktopIcons() {
    $("#desktop-icons").innerHTML = DESKTOP_ICONS.map(([id, ic, label]) => `<button class="d-icon" data-id="${id}"><div class="ic">${ICONS[id] || ic}</div><span>${esc(label)}</span></button>`).join("");
    $$(".d-icon").forEach((b) => {
      b.onclick = (e) => { e.stopPropagation(); $$(".d-icon").forEach((x) => x.classList.remove("selected")); b.classList.add("selected"); if (window.innerWidth <= 760) this.open(b.dataset.id); };
      b.ondblclick = () => this.open(b.dataset.id);
    });
  },

  // ---------- Appearance ----------
  wallpaper() { return this.wallIndex; },
  setWallpaper(n) {
    this.wallIndex = n % 4;
    store.set("wall", this.wallIndex);
    for (const el of [$("#desktop"), $("#lock")]) el.className = el.className.replace(/\bwall-\d\b/g, "").trim() + " wall-" + this.wallIndex;
  },
  toggleDark(force) {
    const on = document.body.classList.toggle("dark", force);
    store.set("dark", on);
    $("#cc-dark").classList.toggle("on", on);
  },

  // ---------- Notifications ----------
  notify(title, text, icon = "🔔") {
    const n = document.createElement("div");
    n.className = "notif";
    n.innerHTML = `<div class="app-icon" style="background:var(--card)">${icon}</div><div><b>${esc(title)}</b><p>${esc(text)}</p></div>`;
    $("#notifications").appendChild(n);
    setTimeout(() => { n.classList.add("out"); setTimeout(() => n.remove(), 300); }, 4500);
  },

  // ---------- Lock ----------
  lock() {
    Object.keys(this.wins).forEach((id) => this.minimize(id));
    $("#lock").classList.remove("hidden", "unlocking");
    $("#desktop").classList.add("hidden");
  },
  unlock() {
    const lock = $("#lock");
    if (lock.classList.contains("hidden")) return;
    lock.classList.add("unlocking");
    $("#desktop").classList.remove("hidden");
    setTimeout(() => lock.classList.add("hidden"), 480);
    if (!this.welcomed) {
      this.welcomed = true;
      setTimeout(() => this.notify(`Namaste from ${C.location} 🇳🇵`, `Welcome to ${C.name}. Press ⌘K / Ctrl+K to search.`, "👋"), 900);
      setTimeout(() => this.open("about"), 600);
    }
  },
};

// ---------- Clock (Nepal Time, UTC+5:45) ----------
function tickClock() {
  const now = new Date(), tz = C.timezone;
  const time = now.toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" });
  $("#mb-clock").textContent = now.toLocaleDateString("en-US", { timeZone: tz, weekday: "short", month: "short", day: "numeric" }) + "  " + time;
  $("#lock-clock").textContent = now.toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit", hour12: false });
  $("#lock-date").textContent = now.toLocaleDateString("en-US", { timeZone: tz, weekday: "long", month: "long", day: "numeric" });
  $("#w-clock-time").textContent = time;
  $("#w-clock-date").textContent = now.toLocaleDateString("en-US", { timeZone: tz, weekday: "long", month: "short", day: "numeric" }) + " · NPT";
}

async function loadWeather() {
  const w = await getWeather();
  if (!w) { $("#w-weather-desc").textContent = "Unavailable"; return; }
  const [ic, desc] = WEATHER_CODES[w.current.weather_code] || ["🌡️", ""];
  const t = Math.round(w.current.temperature_2m);
  $("#mb-weather").textContent = `${ic} ${t}°`;
  $("#w-weather-temp").textContent = `${ic} ${t}°`;
  $("#w-weather-desc").textContent = `${desc} · H ${Math.round(w.daily.temperature_2m_max[0])}° L ${Math.round(w.daily.temperature_2m_min[0])}°`;
}

// ---------- Menus ----------
const MENUS = {
  logo: [["About This Mac", () => OS.open("settings")], ["System Settings…", () => OS.open("settings")], "-", ["Lock Screen", () => OS.lock(), "⌃⌘Q"], ["Restart…", () => location.reload()]],
  file: [["New Note", () => OS.open("notes")], ["New Terminal", () => OS.open("terminal")], "-", ["Close Window", () => OS.focused && OS.close(OS.focused), "⌥W"]],
  edit: [["Undo", () => document.execCommand("undo"), "⌘Z"], ["Copy", () => document.execCommand("copy"), "⌘C"], ["Select All", () => document.execCommand("selectAll"), "⌘A"]],
  view: [["Toggle Dark Mode", () => OS.toggleDark()], ["Next Wallpaper", () => OS.setWallpaper(OS.wallIndex + 1)], ["Enter Full Screen", () => document.documentElement.requestFullscreen?.()]],
  window: [["Minimise", () => OS.focused && OS.minimize(OS.focused)], ["Zoom", () => OS.focused && OS.maximize(OS.focused)], "-", ["Close All", () => Object.keys(OS.wins).forEach((id) => OS.close(id))]],
  help: [["Open Terminal & type 'help'", () => OS.open("terminal")], ["Contact Kushal", () => OS.open("mail")]],
};

function showDropdown(el, items, x, y) {
  el.innerHTML = items.map((it, i) => (it === "-" ? '<div class="dd-sep"></div>' : `<button class="dd-item" data-i="${i}"><span>${esc(it[0])}</span><span class="kbd">${it[2] || ""}</span></button>`)).join("");
  el.classList.remove("hidden");
  el.style.left = Math.min(x, innerWidth - el.offsetWidth - 6) + "px";
  el.style.top = Math.min(y, innerHeight - el.offsetHeight - 6) + "px";
  $$(".dd-item", el).forEach((b) => (b.onclick = (e) => { e.stopPropagation(); hidePopups(); items[b.dataset.i][1](); }));
}

function hidePopups() {
  ["#menu-dropdown", "#context-menu", "#control-center"].forEach((s) => $(s).classList.add("hidden"));
  $$(".mb-item.active").forEach((b) => b.classList.remove("active"));
}

// ---------- Spotlight ----------
let spotSel = 0, spotItems = [];
function openSpotlight() {
  hidePopups();
  $("#spotlight").classList.remove("hidden");
  const inp = $("#spot-input");
  inp.value = ""; renderSpot(""); inp.focus();
}
function renderSpot(q) {
  q = q.toLowerCase().trim();
  const apps = Object.entries(APPS).map(([id, a]) => ({ label: a.name, sub: "Application", app: a, run: () => OS.open(id) }));
  const projects = C.projects.map((p) => ({ label: p.name, sub: "Project", app: { icon: p.emoji, bg: "var(--card)" }, run: () => OS.open("projects") }));
  const extras = [
    { label: "Toggle Dark Mode", sub: "Action", app: { icon: "🌙", bg: "var(--card)" }, run: () => OS.toggleDark() },
    { label: "Lock Screen", sub: "Action", app: { icon: "🔒", bg: "var(--card)" }, run: () => OS.lock() },
  ];
  spotItems = q ? [...apps, ...projects, ...extras].filter((i) => i.label.toLowerCase().includes(q)) : [];
  if (q && !spotItems.length) spotItems = [{ label: `Search the web for “${q}”`, sub: "Browser", app: APPS.safari, run: () => window.open("https://www.google.com/search?q=" + encodeURIComponent(q), "_blank", "noopener") }];
  spotSel = 0;
  drawSpot();
}
function drawSpot() {
  $("#spot-results").innerHTML = spotItems.map((it, i) => `<button class="spot-item ${i === spotSel ? "sel" : ""}" data-i="${i}">${iconHTML(it.app)}<span style="flex:1">${esc(it.label)}</span><small style="opacity:.6">${it.sub}</small></button>`).join("");
  $$(".spot-item").forEach((b) => (b.onclick = () => runSpot(+b.dataset.i)));
}
function runSpot(i) { const it = spotItems[i]; $("#spotlight").classList.add("hidden"); it && it.run(); }

// ---------- Init ----------
function init() {
  $("#lock-name").textContent = C.name;
  $("#lock-avatar").innerHTML = avatarHTML();
  $("#lock-loc").textContent = C.location;
  OS.setWallpaper(OS.wallIndex);
  if (store.get("dark", false)) OS.toggleDark(true);
  OS.buildDock();
  OS.buildDesktopIcons();
  tickClock(); setInterval(tickClock, 1000);
  loadWeather();

  navigator.getBattery?.().then((b) => {
    const upd = () => { $("#mb-battery").textContent = Math.round(b.level * 100) + "%"; $("#mb-battery-fill").setAttribute("width", Math.max(2, 18 * b.level)); };
    upd(); b.onlevelchange = upd;
  });

  // Boot -> lock (add ?unlock to the URL to skip straight to the desktop)
  if (new URLSearchParams(location.search).has("unlock")) { $("#boot").classList.add("hidden"); $("#lock").classList.remove("hidden"); OS.unlock(); }
  else setTimeout(() => { $("#boot").classList.add("hidden"); $("#lock").classList.remove("hidden"); }, 2400);
  $("#unlock-btn").onclick = () => OS.unlock();
  $("#lock").addEventListener("click", (e) => e.target.id === "lock" && OS.unlock());

  // Menu bar
  $$("#menubar [data-menu]").forEach((b) => (b.onclick = (e) => {
    e.stopPropagation();
    const wasActive = b.classList.contains("active");
    hidePopups();
    if (wasActive) return;
    b.classList.add("active");
    const r = b.getBoundingClientRect();
    showDropdown($("#menu-dropdown"), MENUS[b.dataset.menu], r.left, r.bottom + 2);
  }));
  $("#mb-spotlight").onclick = (e) => { e.stopPropagation(); openSpotlight(); };
  $("#mb-weather").onclick = () => OS.open("weather");
  $("#mb-cc").onclick = (e) => { e.stopPropagation(); const cc = $("#control-center"), h = cc.classList.contains("hidden"); hidePopups(); cc.classList.toggle("hidden", !h); };
  $("#control-center").onclick = (e) => e.stopPropagation();
  $("#cc-dark").onclick = () => OS.toggleDark();
  $("#cc-wall").onclick = () => OS.setWallpaper(OS.wallIndex + 1);
  $("#cc-lock").onclick = () => { hidePopups(); OS.lock(); };
  $("#cc-full").onclick = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.());
  $("#cc-bright").oninput = (e) => ($("#brightness").style.opacity = (100 - e.target.value) / 100);

  // Desktop click / right-click
  $("#workspace").addEventListener("click", (e) => { if (e.target.id === "workspace" || e.target.id === "windows") $$(".d-icon").forEach((x) => x.classList.remove("selected")); });
  $("#workspace").addEventListener("contextmenu", (e) => {
    if (e.target.closest(".window")) return;
    e.preventDefault(); hidePopups();
    showDropdown($("#context-menu"), [
      ["New Note", () => OS.open("notes")], ["Open Terminal", () => OS.open("terminal")], "-",
      ["Change Wallpaper", () => OS.setWallpaper(OS.wallIndex + 1)], ["Toggle Dark Mode", () => OS.toggleDark()], "-",
      ["About Kushal", () => OS.open("about")],
    ], e.clientX, e.clientY);
  });
  document.addEventListener("click", hidePopups);

  // Spotlight
  $("#spotlight").addEventListener("click", (e) => e.target.id === "spotlight" && $("#spotlight").classList.add("hidden"));
  $("#spot-input").addEventListener("input", (e) => renderSpot(e.target.value));
  $("#spot-input").addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { spotSel = Math.min(spotSel + 1, spotItems.length - 1); drawSpot(); e.preventDefault(); }
    if (e.key === "ArrowUp") { spotSel = Math.max(spotSel - 1, 0); drawSpot(); e.preventDefault(); }
    if (e.key === "Enter") runSpot(spotSel);
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    const mod = e.metaKey || e.ctrlKey;
    if (!$("#lock").classList.contains("hidden") && $("#boot").classList.contains("hidden") && (e.key === "Enter" || e.key === " ")) { OS.unlock(); return; }
    if (mod && (e.key === "k" || e.key === " ")) { e.preventDefault(); $("#spotlight").classList.contains("hidden") ? openSpotlight() : $("#spotlight").classList.add("hidden"); }
    if (e.key === "Escape") { $("#spotlight").classList.add("hidden"); hidePopups(); }
    if (e.altKey && e.code === "KeyW" && OS.focused) { e.preventDefault(); OS.close(OS.focused); }
  });
}

document.addEventListener("DOMContentLoaded", init);
