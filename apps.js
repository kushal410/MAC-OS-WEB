// App registry: each app renders into a window body.
const C = window.CONFIG;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const initials = () => C.fullName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
const displayName = () => [C.honorific, C.fullName].filter(Boolean).join(" ");
const avatarHTML = () => (C.avatar ? `<img src="${esc(C.avatar)}" alt="${esc(C.fullName)}">` : initials());
const store = {
  get(k, d) { try { const v = localStorage.getItem("kvm:" + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem("kvm:" + k, JSON.stringify(v)); } catch {} },
};

const WEATHER_CODES = {
  0: ["☀️", "Clear sky"], 1: ["🌤️", "Mostly clear"], 2: ["⛅", "Partly cloudy"], 3: ["☁️", "Overcast"],
  45: ["🌫️", "Fog"], 48: ["🌫️", "Rime fog"], 51: ["🌦️", "Light drizzle"], 53: ["🌦️", "Drizzle"], 55: ["🌧️", "Heavy drizzle"],
  61: ["🌧️", "Light rain"], 63: ["🌧️", "Rain"], 65: ["🌧️", "Heavy rain"], 71: ["🌨️", "Light snow"], 73: ["🌨️", "Snow"], 75: ["❄️", "Heavy snow"],
  80: ["🌦️", "Showers"], 81: ["🌧️", "Showers"], 82: ["⛈️", "Violent showers"], 95: ["⛈️", "Thunderstorm"], 96: ["⛈️", "Thunderstorm"], 99: ["⛈️", "Thunderstorm"],
};
let weatherCache = null;
async function getWeather() {
  if (weatherCache) return weatherCache;
  const { lat, lon } = C.coords;
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=${encodeURIComponent(C.timezone)}`;
  weatherCache = fetch(url).then((r) => r.json()).catch(() => null);
  return weatherCache;
}

// ---------- Section renderers shared by Finder / standalone apps ----------
const Sections = {
  about: () => `<div class="about-page">
    <div class="about-hero">
      <div class="avatar">${avatarHTML()}</div>
      <div>
        <h1>${esc(displayName())}</h1>
        <div class="muted">${esc(C.role)} · 📍 ${esc(C.location)}</div>
        <div style="margin-top:6px">${esc(C.tagline)}</div>
      </div>
    </div>
    ${C.about.map((p) => `<p>${esc(p)}</p>`).join("")}
    <h2>Skills</h2>
    <div>${C.skills.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>
    <h2>Find me</h2>
    <div class="socials">${C.socials.map((s) => `<a class="social" href="${esc(s.url)}" target="_blank" rel="noopener">${brandSVG(s.brand) || s.icon}<span>${esc(s.label)}</span></a>`).join("")}</div></div>`,

  projects: () => `<div class="projects-page">
    <h1>Projects</h1><p class="muted">Things I've built and tested.</p>
    <div class="proj-grid">${C.projects.map((p) => `
      <div class="proj-card">
        <div class="proj-head"><span class="proj-ic ${p.logo ? "has-logo" : ""}">${p.logo ? `<img src="${esc(p.logo)}" alt="" loading="lazy">` : p.emoji}</span><h3>${esc(p.name)}</h3></div>
        <p>${esc(p.desc)}</p>
        <div class="proj-tags">${p.tags.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}${p.url ? `<a class="proj-link" href="${esc(p.url)}" target="_blank" rel="noopener">Open ↗</a>` : ""}</div>
      </div>`).join("")}
    </div></div>`,

  resume: () => `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap">
      <div><h1>${esc(displayName())}</h1><div class="muted">${esc(C.role)} · ${esc(C.location)}</div><div class="muted" style="font-size:13px">${esc(C.email)}${C.phone ? " · " + esc(C.phone) : ""}</div></div>
      ${C.resumeUrl ? `<a class="btn" href="${esc(C.resumeUrl)}" target="_blank" rel="noopener">⬇ Download PDF</a>` : ""}
    </div>
    <h2>Experience</h2>
    ${C.experience.map((e) => `<div class="timeline-item"><b>${esc(e.title)}</b> · ${esc(e.org)}<div class="muted" style="font-size:12px">${esc(e.period)}</div>
      ${e.highlights ? `<ul class="bullets">${e.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul>` : `<div style="margin-top:4px">${esc(e.detail)}</div>`}
      ${e.stack ? `<div style="margin-top:6px">${e.stack.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>` : ""}</div>`).join("")}
    <h2>Education</h2>
    ${C.education.map((e) => `<div class="timeline-item"><b>${esc(e.title)}</b><div>${esc(e.org)}</div>${e.detail ? `<div style="font-size:13px">${esc(e.detail)}</div>` : ""}<div class="muted" style="font-size:12px">${esc(e.period)}</div></div>`).join("")}
    <h2>Skills</h2>
    <div>${C.skills.map((s) => `<span class="chip">${esc(s)}</span>`).join("")}</div>`,
};

// ---------- Apps ----------
const APPS = {
  finder: {
    name: "Finder", icon: "🗂️", bg: "linear-gradient(180deg,#6ec6ff,#1e7cf0)", w: 820, h: 520,
    render(body) {
      const items = [["about", "👤", "About Me"], ["projects", "📁", "Projects"], ["resume", "📄", "Resume"]];
      body.innerHTML = `<div class="split"><div class="sidebar"><h6>Favourites</h6>
        ${items.map(([k, i, l]) => `<button class="side-item" data-k="${k}">${i} ${l}</button>`).join("")}
        <button class="side-item" data-open="qa">🧪 QA Automation</button>
        <h6>Locations</h6><button class="side-item" data-open="safari">🌐 Internet</button><button class="side-item" data-open="trash">🗑️ Trash</button>
        </div><div class="content"></div></div>`;
      const content = body.querySelector(".content");
      const show = (k) => {
        body.querySelectorAll("[data-k]").forEach((b) => b.classList.toggle("active", b.dataset.k === k));
        content.innerHTML = Sections[k]();
      };
      body.querySelectorAll("[data-k]").forEach((b) => (b.onclick = () => show(b.dataset.k)));
      body.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => OS.open(b.dataset.open)));
      show("about");
    },
  },

  about: { name: "About Me", icon: "👤", bg: "linear-gradient(135deg,#dc143c,#003893)", w: 920, h: 560, fitContent: true,
    render(body) { body.innerHTML = `<div class="content">${Sections.about()}</div>`; } },

  projects: { name: "Projects", icon: "📁", bg: "linear-gradient(180deg,#7fd1ff,#3b9cf5)", w: 1100, h: 560, fitContent: true,
    render(body) { body.innerHTML = `<div class="content">${Sections.projects()}</div>`; } },

  resume: { name: "Resume", icon: "📄", bg: "linear-gradient(180deg,#fff,#dfe3ea)", w: 680, h: 600,
    render(body) { body.innerHTML = `<div class="content">${Sections.resume()}</div>`; } },

  terminal: {
    name: "Terminal", icon: "⌨️", bg: "linear-gradient(180deg,#3a3a3c,#111)", w: 660, h: 420,
    render(body) {
      body.innerHTML = `<div class="terminal"><div class="out"></div><div class="input-row"><span><span class="prompt">kushal@vip-mac</span>:<span class="path">~</span>$</span><input spellcheck="false" autocomplete="off"></div></div>`;
      const out = body.querySelector(".out"), input = body.querySelector("input"), term = body.querySelector(".terminal");
      const history = []; let hi = 0;
      const print = (t, cls = "") => { const d = document.createElement("div"); d.className = "line " + cls; d.textContent = t; out.appendChild(d); };
      const cmds = {
        help: () => "Commands: about, skills, projects, experience, contact, socials, whoami, date, weather, open <app>, neofetch, echo, clear, exit",
        about: () => C.about.join("\n"),
        whoami: () => `${displayName()}, ${C.role}`,
        skills: () => C.skills.map((s) => "• " + s).join("\n"),
        projects: () => C.projects.map((p) => `• ${p.name} — ${p.desc}`).join("\n"),
        experience: () => C.experience.map((e) => `• ${e.title} @ ${e.org} (${e.period})`).join("\n"),
        contact: () => `Email: ${C.email}${C.phone ? "\nPhone: " + C.phone : ""}`,
        socials: () => C.socials.map((s) => `${s.label}: ${s.url}`).join("\n"),
        date: () => new Date().toLocaleString("en-US", { timeZone: C.timezone, dateStyle: "full", timeStyle: "long" }),
        weather: async () => { const w = await getWeather(); if (!w) return "Weather unavailable."; const [ic, d] = WEATHER_CODES[w.current.weather_code] || ["🌡️", ""]; return `${C.location}: ${ic} ${Math.round(w.current.temperature_2m)}°C, ${d}`; },
        neofetch: () => `        ██╗  ██╗    ${C.fullName.toLowerCase().replace(" ", "")}@vip-mac\n        ██║ ██╔╝    ---------------------\n        █████╔╝     OS: ${C.name} (Web)\n        ██╔═██╗     Host: Browser\n        ██║  ██╗    Location: ${C.location}\n        ╚═╝  ╚═╝    Timezone: ${C.timezone} (UTC+5:45)\n                    Shell: vipsh 1.0\n                    Role: ${C.role}`,
        echo: (a) => a.join(" "),
        open: (a) => { const id = Object.keys(APPS).find((k) => k === a[0] || APPS[k].name.toLowerCase() === a.join(" ").toLowerCase()); if (!id) return `open: no app named "${a.join(" ")}"`; OS.open(id); return `Opening ${APPS[id].name}…`; },
        ls: () => "About.txt  Projects/  Resume.pdf  Notes/  Photos/",
        sudo: () => "Nice try 😄 — permission denied.",
        clear: () => { out.innerHTML = ""; return null; },
        exit: () => { OS.close(body.closest(".window").dataset.id); return null; },
      };
      print(`Last login: ${new Date().toLocaleString("en-US", { timeZone: C.timezone })} — ${C.location}`);
      print("Welcome to vipsh. Type 'help' to get started.");
      input.addEventListener("keydown", async (e) => {
        if (e.key === "ArrowUp") { if (hi > 0) input.value = history[--hi]; e.preventDefault(); return; }
        if (e.key === "ArrowDown") { input.value = hi < history.length - 1 ? history[++hi] : (hi = history.length, ""); return; }
        if (e.key !== "Enter") return;
        const raw = input.value.trim(); input.value = "";
        print(`kushal@vip-mac:~$ ${raw}`, "prompt");
        if (!raw) return;
        history.push(raw); hi = history.length;
        const [c, ...args] = raw.split(/\s+/);
        const fn = cmds[c.toLowerCase()];
        const res = fn ? await fn(args) : `vipsh: command not found: ${c}`;
        if (res != null) print(res);
        term.parentElement.scrollTop = term.parentElement.scrollHeight;
      });
      term.addEventListener("click", () => input.focus());
      setTimeout(() => input.focus(), 50);
    },
  },

  notes: {
    name: "Notes", icon: "📝", bg: "linear-gradient(180deg,#fff7c2,#ffd84d)", w: 720, h: 480,
    render(body) {
      let notes = store.get("notes", C.notes.map((n) => ({ ...n })));
      let cur = 0;
      body.innerHTML = `<div class="split"><div class="sidebar notes-list"></div><div class="notes-editor"><div class="note-toolbar"><button class="btn ghost" data-a="new">＋ New</button><button class="btn ghost" data-a="del">🗑</button></div><textarea placeholder="Start typing…"></textarea></div></div>`;
      const list = body.querySelector(".notes-list"), ta = body.querySelector("textarea");
      const draw = () => {
        list.innerHTML = notes.map((n, i) => `<button class="side-item ${i === cur ? "active" : ""}" data-i="${i}"><b>${esc(n.title || "New Note")}</b><small>${esc(n.body.split("\n").slice(1).join(" ").trim() || "No additional text")}</small></button>`).join("");
        list.querySelectorAll("[data-i]").forEach((b) => (b.onclick = () => { cur = +b.dataset.i; load(); }));
      };
      const load = () => { ta.value = notes[cur] ? notes[cur].body : ""; draw(); };
      ta.oninput = () => { if (!notes[cur]) return; notes[cur].body = ta.value; notes[cur].title = ta.value.split("\n")[0].slice(0, 40); store.set("notes", notes); draw(); };
      body.querySelector('[data-a="new"]').onclick = () => { notes.unshift({ title: "New Note", body: "" }); cur = 0; store.set("notes", notes); load(); ta.focus(); };
      body.querySelector('[data-a="del"]').onclick = () => { notes.splice(cur, 1); if (!notes.length) notes.push({ title: "New Note", body: "" }); cur = 0; store.set("notes", notes); load(); };
      load();
    },
  },

  safari: {
    name: "Browser", icon: "🧭", bg: "linear-gradient(180deg,#e9f6ff,#5ab0ff)", w: 1000, h: 640,
    render(body) {
      const GOOGLE_HOME = "https://www.google.com/webhp?igu=1";
      const shortcuts = [
        ["Google", "google", GOOGLE_HOME],
        ["Wikipedia", "wikipedia", "https://en.m.wikipedia.org/wiki/Kathmandu"],
        ["OpenStreetMap", "openstreetmap", "https://www.openstreetmap.org/export/embed.html?bbox=85.28%2C27.68%2C85.37%2C27.75&layer=mapnik"],
        ...C.socials.map((s) => [s.label, s.brand, s.url]),
      ];
      // Most sites refuse to be framed; only these work inside a tab (Google via its igu=1 pages).
      const embeddable = /^https:\/\/([a-z]+\.)?(m\.)?wikipedia\.org\/|^https:\/\/www\.openstreetmap\.org\/|^https:\/\/www\.google\.com\/(webhp|search)\?igu=1/;
      const ICON = {
        back: '<svg viewBox="0 0 20 20"><path d="M12.5 4.5 7 10l5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        fwd: '<svg viewBox="0 0 20 20"><path d="M7.5 4.5 13 10l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        reload: '<svg viewBox="0 0 20 20"><path d="M15.5 10a5.5 5.5 0 1 1-1.6-3.9M15.5 4v3.5H12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        home: '<svg viewBox="0 0 20 20"><path d="M3.5 9.5 10 4l6.5 5.5M5.5 8v7.5h3.5v-4h2v4h3.5V8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        lock: '<svg viewBox="0 0 16 16"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5" fill="currentColor"/><path d="M5.5 7V5.2a2.5 2.5 0 0 1 5 0V7" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>',
        search: '<svg viewBox="0 0 16 16"><circle cx="7" cy="7" r="4.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="m10.5 10.5 3 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
        close: '<svg viewBox="0 0 12 12"><path d="m3 3 6 6M9 3 3 9" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>',
        plus: '<svg viewBox="0 0 16 16"><path d="M8 3v10M3 8h10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
        globe: '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M2 8h12M8 2c1.8 1.7 2.6 3.7 2.6 6S9.8 12.3 8 14M8 2C6.2 3.7 5.4 5.7 5.4 8s.8 4.3 2.6 6" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>',
      };
      const describe = (u) => {
        if (!u) return { title: "New Tab", icon: ICON.globe };
        try {
          const url = new URL(u), host = url.hostname;
          if (host === "www.google.com") {
            const q = url.searchParams.get("q");
            return { title: q ? `${q} - Google Search` : "Google", icon: brandSVG("google") };
          }
          if (host.endsWith("wikipedia.org")) {
            const page = decodeURIComponent(url.pathname.split("/wiki/")[1] || "").replace(/_/g, " ");
            return { title: page ? `${page} - Wikipedia` : "Wikipedia", icon: brandSVG("wikipedia") };
          }
          if (host.endsWith("openstreetmap.org")) return { title: "OpenStreetMap", icon: brandSVG("openstreetmap") };
          return { title: host.replace(/^www\./, ""), icon: ICON.globe };
        } catch { return { title: u, icon: ICON.globe }; }
      };
      const toURL = (text) => {
        text = text.trim();
        if (/^https?:\/\//i.test(text)) return text;
        if (/^[^\s]+\.[a-z]{2,}(\/\S*)?$/i.test(text)) return "https://" + text;
        return "https://www.google.com/search?igu=1&q=" + encodeURIComponent(text);
      };
      // Hide Google's igu=1 embed flag from the address bar
      const shown = (u) => (u ? u.replace("?igu=1&", "?").replace(/[?&]igu=1$/, "") : "");

      body.innerHTML = `<div class="chrome">
        <div class="ch-tabs"><div class="ch-tablist" role="tablist"></div><button class="ch-newtab" title="New tab">${ICON.plus}</button></div>
        <div class="ch-toolbar">
          <button class="ch-btn" data-a="back" title="Back">${ICON.back}</button>
          <button class="ch-btn" data-a="fwd" title="Forward">${ICON.fwd}</button>
          <button class="ch-btn" data-a="reload" title="Reload">${ICON.reload}</button>
          <button class="ch-btn" data-a="home" title="Home">${ICON.home}</button>
          <label class="ch-omni"><span class="ch-omni-icon"></span><input spellcheck="false" autocomplete="off" placeholder="Search Google or type a URL"></label>
        </div>
        <div class="ch-view"></div></div>`;
      const $ = (s) => body.querySelector(s);
      const tablist = $(".ch-tablist"), view = $(".ch-view"), omni = $(".ch-omni input"), omniIcon = $(".ch-omni-icon");
      let tabs = [], active = null, seq = 0;

      const ntpHTML = () => `<div class="ch-ntp">
        <div class="ch-ntp-logo">${brandSVG("google")}<span>Google</span></div>
        <form class="ch-ntp-search">${ICON.search}<input placeholder="Search Google or type a URL" spellcheck="false" autocomplete="off"></form>
        <div class="ch-tiles">${shortcuts.map(([n, b, u]) => `<button class="ch-tile" data-u="${esc(u)}"><span class="ch-tile-ic">${brandSVG(b)}</span><span class="ch-tile-name">${esc(n)}</span></button>`).join("")}</div>
        <p class="muted ch-note">Some sites can't be shown inside this window, so they open in a new browser tab.</p></div>`;

      const newTab = (url = null) => {
        const t = { id: ++seq, url: null, back: [], fwd: [] };
        t.pane = document.createElement("div"); t.pane.className = "ch-pane";
        t.ntp = document.createElement("div"); t.ntp.innerHTML = ntpHTML(); t.ntp = t.ntp.firstElementChild;
        t.frame = document.createElement("iframe");
        t.frame.setAttribute("referrerpolicy", "no-referrer");
        t.frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups");
        t.frame.className = "hidden";
        t.pane.append(t.ntp, t.frame); view.appendChild(t.pane);
        t.ntp.querySelectorAll("[data-u]").forEach((b) => (b.onclick = () => navigate(t, b.dataset.u)));
        t.ntp.querySelector("form").onsubmit = (e) => { e.preventDefault(); const v = e.target.querySelector("input").value; if (v.trim()) navigate(t, toURL(v)); };
        tabs.push(t); select(t);
        if (url) navigate(t, url);
        else setTimeout(() => t.ntp.querySelector("input").focus(), 30);
        return t;
      };
      const show = (t, url) => {
        t.url = url;
        t.ntp.classList.toggle("hidden", !!url);
        t.frame.classList.toggle("hidden", !url);
        if (url) { t.frame.src = url; t.loading = true; } else t.frame.src = "about:blank";
        draw();
      };
      const navigate = (t, url) => {
        if (url && !embeddable.test(url)) {
          window.open(url, "_blank", "noopener");
          OS.notify("Opened in a new tab", `${describe(url).title} can't be shown inside this window.`, "🌐");
          return;
        }
        if (url === t.url) return reload();
        t.back.push(t.url); t.fwd = [];
        show(t, url);
      };
      const select = (t) => { active = t; tabs.forEach((x) => x.pane.classList.toggle("hidden", x !== t)); draw(); };
      const closeTab = (t) => {
        const i = tabs.indexOf(t);
        t.frame.src = "about:blank"; t.pane.remove(); tabs.splice(i, 1);
        if (!tabs.length) return newTab();
        if (active === t) select(tabs[Math.min(i, tabs.length - 1)]); else draw();
      };
      const reload = () => { if (active.url) { active.frame.src = active.url; active.loading = true; draw(); } };
      const draw = () => {
        tablist.innerHTML = tabs.map((t) => {
          const d = describe(t.url);
          return `<div class="ch-tab ${t === active ? "active" : ""}" data-id="${t.id}" role="tab" title="${esc(d.title)}">
            <span class="ch-fav ${t.loading ? "loading" : ""}">${d.icon}</span><span class="ch-title">${esc(d.title)}</span>
            <button class="ch-x" title="Close tab">${ICON.close}</button></div>`;
        }).join("");
        tablist.querySelectorAll(".ch-tab").forEach((el) => {
          const t = tabs.find((x) => x.id === +el.dataset.id);
          el.onclick = () => select(t);
          el.onauxclick = (e) => e.button === 1 && closeTab(t);
          el.querySelector(".ch-x").onclick = (e) => { e.stopPropagation(); closeTab(t); };
        });
        if (!active) return;
        $('[data-a="back"]').disabled = !active.back.length;
        $('[data-a="fwd"]').disabled = !active.fwd.length;
        $('[data-a="reload"]').disabled = !active.url;
        if (document.activeElement !== omni) omni.value = shown(active.url);
        omniIcon.innerHTML = active.url ? ICON.lock : ICON.search;
        omniIcon.title = active.url ? "Connection is secure" : "";
      };

      $('[data-a="back"]').onclick = () => { const t = active; if (!t.back.length) return; t.fwd.push(t.url); show(t, t.back.pop()); };
      $('[data-a="fwd"]').onclick = () => { const t = active; if (!t.fwd.length) return; t.back.push(t.url); show(t, t.fwd.pop()); };
      $('[data-a="reload"]').onclick = reload;
      $('[data-a="home"]').onclick = () => navigate(active, null);
      $(".ch-newtab").onclick = () => newTab();
      omni.onfocus = () => { omni.value = shown(active.url); omni.select(); };
      omni.onblur = () => draw();
      omni.onkeydown = (e) => {
        if (e.key === "Enter" && omni.value.trim()) { navigate(active, toURL(omni.value)); omni.blur(); }
        if (e.key === "Escape") omni.blur();
      };
      view.addEventListener("load", (e) => {
        const t = tabs.find((x) => x.frame === e.target);
        if (t && t.loading) { t.loading = false; draw(); }
      }, true);
      body.addEventListener("keydown", (e) => {
        const mod = e.metaKey || e.ctrlKey;
        if (mod && e.key.toLowerCase() === "l") { e.preventDefault(); omni.focus(); }
        if (e.altKey && e.key === "ArrowLeft") $('[data-a="back"]').click();
        if (e.altKey && e.key === "ArrowRight") $('[data-a="fwd"]').click();
      });
      newTab();
    },
  },

  photos: {
    name: "Photos", icon: "🌸", bg: "conic-gradient(from 0deg,#ff5f57,#febc2e,#28c840,#0a84ff,#bf5af2,#ff5f57)", w: 760, h: 520,
    render(body) {
      const placeholders = ["🏔️", "🛕", "🥟", "🌄", "🪁", "🙏", "🌺", "🏞️", "🐐"].map((e, i) => ({ e, g: `linear-gradient(${i * 40}deg, hsl(${i * 37},70%,60%), hsl(${i * 37 + 60},70%,45%))` }));
      const items = C.photos.length
        ? C.photos.map((p) => (typeof p === "string" ? { u: p, t: p } : { u: p.src, t: p.thumb || p.src }))
        : placeholders;
      body.innerHTML = `<div class="photos-grid">${items.map((p, i) => `<div data-i="${i}" style="background:${p.u ? `url('${esc(p.t)}') center/cover` : p.g}">${p.u ? "" : p.e}</div>`).join("")}</div>`;
      body.querySelectorAll("[data-i]").forEach((d) => (d.onclick = () => {
        const p = items[d.dataset.i];
        const lb = document.createElement("div"); lb.className = "lightbox";
        lb.innerHTML = `<div style="background:${p.u ? `url('${esc(p.u)}') center/contain no-repeat` : p.g}">${p.u ? "" : p.e}</div>`;
        lb.onclick = () => lb.remove(); body.appendChild(lb);
      }));
    },
  },

  music: {
    name: "Music", icon: "🎵", bg: "linear-gradient(180deg,#ff6b81,#fa233b)", w: 380, h: 560,
    render(body) {
      const tracks = C.music; let i = 0; const audio = new Audio(); audio.preload = "metadata";
      const mmss = (s) => (isFinite(s) ? `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}` : "0:00");
      body.innerHTML = `<div class="music"><div class="album">🎧</div><div style="text-align:center"><b class="t"></b><div class="muted a"></div></div>
        <input class="seek" type="range" min="0" max="1000" step="1" value="0" aria-label="Seek" disabled><div class="times muted"><span class="cur">0:00</span><span class="dur">0:00</span></div>
        <div class="controls"><button data-a="prev" title="Previous">⏮</button><button class="skip" data-a="back" title="Back 10 seconds">−10s</button><button data-a="play" title="Play / pause">▶️</button><button class="skip" data-a="fwd" title="Forward 10 seconds">+10s</button><button data-a="next" title="Next">⏭</button></div>
        <div class="track-list">${tracks.map((t, n) => `<div class="track" data-n="${n}"><i class="thumb" style="${t.cover ? `background-image:url('${esc(t.cover)}')` : ""}">${t.cover ? "" : "🎵"}</i><span>${esc(t.title)}</span><span class="muted">${esc(t.artist)}</span></div>`).join("")}</div></div>`;
      const $ = (s) => body.querySelector(s), album = $(".album"), playBtn = $('[data-a="play"]');
      const load = (n) => {
        i = (n + tracks.length) % tracks.length; const t = tracks[i];
        $(".t").textContent = t.title; $(".a").textContent = t.artist;
        album.classList.toggle("has-cover", !!t.cover);
        album.style.backgroundImage = t.cover ? `url('${t.cover}')` : "";
        album.textContent = t.cover ? "" : "🎧";
        body.querySelectorAll(".track").forEach((el) => el.classList.toggle("active", +el.dataset.n === i));
        audio.src = t.src ? encodeURI(t.src) : "";
      };
      const play = () => {
        if (!tracks[i].src) { OS.notify("Music", "Add MP3 links in config.js → music to play tracks.", "🎵"); return; }
        audio.play(); playBtn.textContent = "⏸"; album.classList.add("spin");
      };
      const pause = () => { audio.pause(); playBtn.textContent = "▶️"; album.classList.remove("spin"); };
      playBtn.onclick = () => (audio.paused ? play() : pause());
      $('[data-a="next"]').onclick = () => { load(i + 1); if (!audio.paused || album.classList.contains("spin")) play(); };
      $('[data-a="prev"]').onclick = () => { load(i - 1); if (album.classList.contains("spin")) play(); };
      body.querySelectorAll(".track").forEach((el) => (el.onclick = () => { load(+el.dataset.n); play(); }));
      // Seek slider: drag or click anywhere on it; the time label follows while dragging
      const seek = $(".seek");
      let dragging = false;
      const paintSeek = (frac) => { seek.value = Math.round(frac * 1000); seek.style.setProperty("--p", frac * 100 + "%"); };
      audio.ontimeupdate = () => {
        if (dragging || !audio.duration) return;
        paintSeek(audio.currentTime / audio.duration);
        $(".cur").textContent = mmss(audio.currentTime);
      };
      audio.onloadedmetadata = () => { $(".dur").textContent = mmss(audio.duration); seek.disabled = false; };
      audio.onemptied = () => { seek.disabled = true; paintSeek(0); $(".cur").textContent = "0:00"; $(".dur").textContent = "0:00"; };
      seek.oninput = () => {
        dragging = true;
        const frac = seek.value / 1000;
        seek.style.setProperty("--p", frac * 100 + "%");
        if (audio.duration) $(".cur").textContent = mmss(frac * audio.duration);
      };
      seek.onchange = () => { dragging = false; if (audio.duration) audio.currentTime = (seek.value / 1000) * audio.duration; };
      const skipBy = (s) => { if (audio.duration) audio.currentTime = Math.min(audio.duration, Math.max(0, audio.currentTime + s)); };
      $('[data-a="back"]').onclick = () => skipBy(-10);
      $('[data-a="fwd"]').onclick = () => skipBy(10);
      audio.onended = () => { load(i + 1); play(); };
      load(0);
      return () => audio.pause();
    },
  },

  calculator: {
    name: "Calculator", icon: "🧮", bg: "linear-gradient(180deg,#5a5a5e,#2c2c2e)", w: 320, h: 540, fixed: true,
    render(body) {
      const keys = [["AC", "fn"], ["±", "fn"], ["%", "fn"], ["÷", "op"], ["7"], ["8"], ["9"], ["×", "op"], ["4"], ["5"], ["6"], ["−", "op"], ["1"], ["2"], ["3"], ["+", "op"], ["0", "zero"], ["."], ["=", "op eq"]];
      body.innerHTML = `<div class="calc" tabindex="0"><div class="calc-screen"><div class="calc-expr"></div><div class="calc-display">0</div></div>
        <div class="calc-keys">${keys.map(([k, c = ""]) => `<button class="${c}" data-k="${k}">${k}</button>`).join("")}</div></div>`;
      const root = body.querySelector(".calc"), disp = body.querySelector(".calc-display"), expr = body.querySelector(".calc-expr");
      const acBtn = body.querySelector('[data-k="AC"]');
      const MAX_DIGITS = 12;
      let cur = "0", prev = null, op = null, fresh = false, error = false;
      const calc = (x, y, o) => ({ "+": x + y, "−": x - y, "×": x * y, "÷": y === 0 ? NaN : x / y }[o]);
      // Results: up to 12 significant digits, exponent form when too big or too small
      const fmt = (n) => {
        if (!isFinite(n)) return "Error";
        const abs = Math.abs(n);
        if (abs !== 0 && (abs >= 1e12 || abs < 1e-9)) return n.toExponential(6).replace(/\.?0+e/, "e").replace("e+", "e");
        return String(+n.toPrecision(MAX_DIGITS));
      };
      // Display: group the integer part with commas, keep a typed trailing "." or zeros
      const pretty = (str) => {
        if (str === "Error" || /e/.test(str)) return str;
        const neg = str.startsWith("-"), [int, dec] = str.replace("-", "").split(".");
        return (neg ? "-" : "") + Number(int).toLocaleString("en-US") + (dec !== undefined ? "." + dec : "");
      };
      // Shrink the font until the number fits the display width
      const fit = () => {
        let size = 56;
        disp.style.fontSize = size + "px";
        while (disp.scrollWidth > disp.clientWidth && size > 20) disp.style.fontSize = --size + "px";
      };
      const render = () => {
        disp.textContent = pretty(cur);
        expr.textContent = op ? `${pretty(prev)} ${op}` : "";
        acBtn.textContent = cur !== "0" && !fresh ? "C" : "AC";
        body.querySelectorAll(".op").forEach((b) => b.classList.toggle("active", fresh && b.dataset.k === op));
        fit();
      };
      const press = (k) => {
        if (error && k !== "AC" && k !== "C") { cur = "0"; prev = op = null; error = false; }
        const digits = cur.replace(/[-.]/g, "").length;
        if (/^[0-9]$/.test(k)) {
          if (fresh || cur === "0") { cur = k; fresh = false; }
          else if (cur === "-0") cur = "-" + k;
          else if (digits < MAX_DIGITS) cur += k;
        } else if (k === ".") {
          if (fresh) { cur = "0"; fresh = false; }
          if (!cur.includes(".") && digits < MAX_DIGITS) cur += ".";
        } else if (k === "AC" || k === "C") {
          if (k === "C" && cur !== "0") cur = "0"; else { cur = "0"; prev = op = null; }
          fresh = false;
        } else if (k === "⌫") {
          if (!fresh) cur = cur.length > 1 && cur !== "-0" ? cur.slice(0, -1).replace(/^-$/, "0") : "0";
        } else if (k === "±") {
          cur = cur.startsWith("-") ? cur.slice(1) : cur === "0" ? "-0" : "-" + cur;
        } else if (k === "%") {
          cur = fmt(+cur / 100); fresh = true;
        } else if (k === "=") {
          if (op) { cur = fmt(calc(+prev, +cur, op)); prev = op = null; fresh = true; }
        } else {
          if (op && !fresh) cur = fmt(calc(+prev, +cur, op));
          prev = cur; op = k; fresh = true;
        }
        if (cur === "Error") error = true;
        render();
      };
      body.querySelectorAll(".calc-keys button").forEach((b) => (b.onclick = () => { press(b.textContent); root.focus(); }));
      const keymap = { "/": "÷", "*": "×", "x": "×", "-": "−", "+": "+", "=": "=", "Enter": "=", "%": "%", ".": ".", ",": ".", "Backspace": "⌫", "Escape": "AC", "Delete": "AC" };
      root.addEventListener("keydown", (e) => {
        const k = /^[0-9]$/.test(e.key) ? e.key : keymap[e.key];
        if (!k) return;
        e.preventDefault(); press(k === "AC" ? acBtn.textContent : k);
        const btn = body.querySelector(`[data-k="${k === "⌫" ? "AC" : k}"]`);
        if (btn && k !== "⌫") { btn.classList.add("pressed"); setTimeout(() => btn.classList.remove("pressed"), 120); }
      });
      render();
      setTimeout(() => root.focus(), 50);
    },
  },

  weather: {
    name: "Weather", icon: "⛅", bg: "linear-gradient(180deg,#4aa3ff,#1d6fe0)", w: 520, h: 480,
    async render(body) {
      body.innerHTML = `<div class="weather"><h2>${esc(C.location)}</h2><p>Loading…</p></div>`;
      const w = await getWeather();
      if (!w) { body.querySelector("p").textContent = "Couldn't load weather right now."; return; }
      const [ic, desc] = WEATHER_CODES[w.current.weather_code] || ["🌡️", ""];
      const days = w.daily.time.map((t, n) => {
        const d = new Date(t + "T00:00").toLocaleDateString("en-US", { weekday: "short" });
        const [di] = WEATHER_CODES[w.daily.weather_code[n]] || ["🌡️"];
        return `<div><div>${n ? d : "Today"}</div><div style="font-size:24px;margin:4px 0">${di}</div><b>${Math.round(w.daily.temperature_2m_max[n])}°</b> <span style="opacity:.75">${Math.round(w.daily.temperature_2m_min[n])}°</span></div>`;
      }).join("");
      body.innerHTML = `<div class="weather"><div style="font-size:22px">📍 ${esc(C.location)}</div><div class="temp">${Math.round(w.current.temperature_2m)}°</div>
        <div style="font-size:18px">${ic} ${desc}</div><div style="opacity:.85;margin-top:4px">💧 ${w.current.relative_humidity_2m}% · 💨 ${Math.round(w.current.wind_speed_10m)} km/h</div>
        <div class="forecast">${days}</div></div>`;
    },
  },

  mail: {
    name: "Contact", icon: "✉️", bg: "linear-gradient(180deg,#6cc4ff,#1a7cf5)", w: 560, h: 540,
    render(body) {
      body.innerHTML = `<div class="content"><h1>Get in touch</h1><p class="muted">Namaste 👋 Feel free to reach out, I'd love to hear from you.</p>
        <form class="form"><label>Your name</label><input name="n" required><label>Subject</label><input name="s" required>
        <label>Message</label><textarea name="m" required></textarea><div style="margin-top:14px;display:flex;gap:8px;flex-wrap:wrap"><button class="btn" type="submit">Send message</button>
        ${C.socials.map((s) => `<a class="btn ghost social-btn" href="${esc(s.url)}" target="_blank" rel="noopener" title="${esc(s.label)}">${brandSVG(s.brand) || s.icon}</a>`).join("")}</div></form>
        <p class="muted" style="margin-top:16px"><a href="mailto:${esc(C.email)}">${esc(C.email)}</a>${C.phone ? ` · <a href="tel:${esc(C.phone.replace(/\s/g, ""))}">${esc(C.phone)}</a>` : ""}</p></div>`;
      body.querySelector("form").onsubmit = (e) => {
        e.preventDefault(); const f = e.target;
        location.href = `mailto:${C.email}?subject=${encodeURIComponent(f.s.value)}&body=${encodeURIComponent(f.m.value + "\n\n— " + f.n.value)}`;
      };
    },
  },

  snake: {
    name: "Snake", icon: "🐍", bg: "linear-gradient(180deg,#3ddc84,#0f8a46)", w: 440, h: 520, fixed: true,
    render(body) {
      body.innerHTML = `<div class="game"><div>Score: <b class="sc">0</b> · Best: <b class="best">${store.get("snake", 0)}</b></div><canvas width="360" height="360" tabindex="0"></canvas><div class="msg">Click the board, then use arrow keys / WASD</div></div>`;
      const cv = body.querySelector("canvas"), ctx = cv.getContext("2d"), N = 18, S = 20;
      let snake, dir, nextDir, food, score, timer;
      const reset = () => { snake = [{ x: 8, y: 9 }, { x: 7, y: 9 }, { x: 6, y: 9 }, { x: 5, y: 9 }, { x: 4, y: 9 }]; dir = nextDir = { x: 1, y: 0 }; score = 0; placeFood(); body.querySelector(".sc").textContent = 0; };
      const placeFood = () => { do food = { x: Math.floor(Math.random() * N), y: Math.floor(Math.random() * N) }; while (snake.some((s) => s.x === food.x && s.y === food.y)); };
      let ticks = 0;
      const cx = (s) => s.x * S + S / 2, cy = (s) => s.y * S + S / 2;
      const draw = () => {
        for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { ctx.fillStyle = (x + y) % 2 ? "#12241a" : "#152a1e"; ctx.fillRect(x * S, y * S, S, S); }
        ctx.font = "16px serif"; ctx.fillText("🥟", food.x * S + 1, food.y * S + 16);
        // body: tapered, rounded segments from tail to neck, with alternating scale bands
        ctx.lineCap = "round";
        for (let i = snake.length - 1; i > 0; i--) {
          const taper = Math.min(1, (snake.length - i) / 3);
          ctx.lineWidth = 6 + (S - 10) * taper;
          ctx.strokeStyle = i % 2 ? "#3ddc84" : "#2fbf6f";
          const a = snake[i], b = snake[i - 1], dx = b.x - a.x, dy = b.y - a.y;
          ctx.beginPath();
          if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
            // segment wraps through a wall: draw a stub out of each side
            const sx = Math.abs(dx) > 1 ? -Math.sign(dx) : 0, sy = Math.abs(dy) > 1 ? -Math.sign(dy) : 0;
            ctx.moveTo(cx(a), cy(a)); ctx.lineTo(cx(a) + sx * S, cy(a) + sy * S);
            ctx.moveTo(cx(b), cy(b)); ctx.lineTo(cx(b) - sx * S, cy(b) - sy * S);
          } else { ctx.moveTo(cx(a), cy(a)); ctx.lineTo(cx(b), cy(b)); }
          ctx.stroke();
          ctx.fillStyle = "#1c8f4b"; ctx.beginPath(); ctx.arc(cx(snake[i]), cy(snake[i]), 1.6 + 1.2 * taper, 0, Math.PI * 2); ctx.fill();
        }
        // head with eyes looking where it's going and a flickering forked tongue
        const h = snake[0], hx = cx(h), hy = cy(h), fx = dir.x, fy = dir.y, px = -fy, py = fx;
        if (ticks % 6 < 3) {
          const tx = hx + fx * (S / 2 + 6), ty = hy + fy * (S / 2 + 6);
          ctx.strokeStyle = "#ff3b30"; ctx.lineWidth = 1.6; ctx.beginPath();
          ctx.moveTo(hx + fx * S / 2, hy + fy * S / 2); ctx.lineTo(tx, ty);
          ctx.moveTo(tx, ty); ctx.lineTo(tx + fx * 3 + px * 3, ty + fy * 3 + py * 3);
          ctx.moveTo(tx, ty); ctx.lineTo(tx + fx * 3 - px * 3, ty + fy * 3 - py * 3); ctx.stroke();
        }
        ctx.fillStyle = "#5df0a0"; ctx.beginPath(); ctx.ellipse(hx + fx * 1.5, hy + fy * 1.5, S / 2 + 1, S / 2 - 1, Math.atan2(fy, fx), 0, Math.PI * 2); ctx.fill();
        [1, -1].forEach((side) => {
          const ex = hx + fx * 3 + px * 4.5 * side, ey = hy + fy * 3 + py * 4.5 * side;
          ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex, ey, 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = "#0b2614"; ctx.beginPath(); ctx.arc(ex + fx * 1.2, ey + fy * 1.2, 1.7, 0, Math.PI * 2); ctx.fill();
        });
      };
      const tick = () => {
        ticks++;
        // walls wrap around; only biting your own body ends the game
        dir = nextDir; const h = { x: (snake[0].x + dir.x + N) % N, y: (snake[0].y + dir.y + N) % N };
        const eats = h.x === food.x && h.y === food.y;
        const solid = eats ? snake : snake.slice(0, -1); // the tail moves away this tick unless we grow
        if (solid.some((s) => s.x === h.x && s.y === h.y)) {
          clearInterval(timer); timer = null;
          if (score > store.get("snake", 0)) { store.set("snake", score); body.querySelector(".best").textContent = score; }
          body.querySelector(".msg").textContent = `You bit yourself! 🐍 Score ${score}. Press Space to restart.`; return;
        }
        snake.unshift(h);
        if (eats) { score++; body.querySelector(".sc").textContent = score; placeFood(); } else snake.pop();
        draw();
      };
      const start = () => { reset(); clearInterval(timer); timer = setInterval(tick, 110); body.querySelector(".msg").textContent = "Eat the momos 🥟 · walls wrap around"; };
      const map = { ArrowUp: [0, -1], w: [0, -1], ArrowDown: [0, 1], s: [0, 1], ArrowLeft: [-1, 0], a: [-1, 0], ArrowRight: [1, 0], d: [1, 0] };
      cv.addEventListener("keydown", (e) => {
        if (e.key === " ") { start(); e.preventDefault(); return; }
        const m = map[e.key]; if (!m) return; e.preventDefault();
        if (!timer) start();
        if (m[0] !== -dir.x || m[1] !== -dir.y) nextDir = { x: m[0], y: m[1] };
      });
      cv.addEventListener("click", () => cv.focus());
      reset(); draw();
      return () => clearInterval(timer);
    },
  },

  kite: {
    name: "Kite Rush", icon: "🪁", bg: "linear-gradient(180deg,#7fd3ff,#ff9a62)", w: 440, h: 600, fixed: true,
    render(body) {
      body.innerHTML = `<div class="game kite-game"><div>Score: <b class="sc">0</b> · Best: <b class="best">${store.get("kite", 0)}</b></div><canvas width="400" height="500" tabindex="0"></canvas><div class="msg">Click / tap / Space to fly your Dashain kite 🪁</div></div>`;
      const cv = body.querySelector("canvas"), ctx = cv.getContext("2d"), W = 400, H = 500, GAP = 150, OW = 62;
      const msg = body.querySelector(".msg"), scEl = body.querySelector(".sc");
      let state = "ready", kite, obs, score, speed, spawn, raf, last, t = 0;
      const reset = () => { kite = { x: 110, y: H / 2, vy: 0 }; obs = []; score = 0; speed = 150; spawn = 0; scEl.textContent = 0; };
      const flap = () => {
        if (state === "over") { reset(); state = "ready"; msg.textContent = "Click / tap / Space to fly your Dashain kite 🪁"; return; }
        if (state === "ready") { state = "play"; msg.textContent = "Fly through the gaps!"; }
        kite.vy = -320;
      };
      const crash = () => {
        state = "over";
        if (score > store.get("kite", 0)) { store.set("kite", score); body.querySelector(".best").textContent = score; }
        msg.textContent = `Your kite got cut! 🪁✂️ Score ${score}. Click or Space to retry.`;
      };
      const update = (dt) => {
        if (state === "ready") { kite.y = H / 2 + Math.sin(t * 3) * 8; return; }
        if (state !== "play") return;
        kite.vy += 1050 * dt; kite.y += kite.vy * dt;
        speed += dt * 3;
        spawn -= dt;
        if (spawn <= 0) { obs.push({ x: W + 10, gy: 90 + Math.random() * (H - 180 - GAP), passed: false }); spawn = 1.55; }
        obs.forEach((o) => {
          o.x -= speed * dt;
          if (!o.passed && o.x + OW < kite.x) { o.passed = true; scEl.textContent = ++score; }
        });
        obs = obs.filter((o) => o.x > -OW - 10);
        if (kite.y < 0 || kite.y > H - 30) return crash();
        for (const o of obs) {
          if (kite.x + 12 > o.x && kite.x - 12 < o.x + OW && (kite.y - 12 < o.gy || kite.y + 12 > o.gy + GAP)) return crash();
        }
      };
      const drawTower = (x, top) => {
        // tiered pagoda rising from the ground
        ctx.fillStyle = "#9b3b22"; ctx.fillRect(x + 8, top, OW - 16, H - top);
        for (let y = top + 18; y < H; y += 46) {
          ctx.fillStyle = "#4a2a1a";
          ctx.beginPath(); ctx.moveTo(x - 4, y + 10); ctx.lineTo(x + OW / 2, y - 6); ctx.lineTo(x + OW + 4, y + 10); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = "#e8b43a"; ctx.beginPath(); ctx.moveTo(x + OW / 2 - 5, top); ctx.lineTo(x + OW / 2, top - 14); ctx.lineTo(x + OW / 2 + 5, top); ctx.fill();
      };
      const drawCloud = (x, bottom) => {
        ctx.fillStyle = "#5b6378"; ctx.fillRect(x, 0, OW, bottom - 14);
        ctx.fillStyle = "#6e778e";
        [[10, 0], [31, 6], [52, 0]].forEach(([dx, dy]) => { ctx.beginPath(); ctx.arc(x + dx, bottom - 14 + dy, 16, 0, Math.PI * 2); ctx.fill(); });
      };
      const draw = () => {
        const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#7fd3ff"); g.addColorStop(0.75, "#ffd0a1"); g.addColorStop(1, "#ff9a62");
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
        // distant Himalaya
        ctx.fillStyle = "rgba(255,255,255,.75)"; ctx.beginPath(); ctx.moveTo(0, 360);
        [[60, 300], [120, 340], [190, 270], [250, 330], [320, 285], [400, 345]].forEach(([x, y]) => ctx.lineTo(x, y)); ctx.lineTo(400, H); ctx.lineTo(0, H); ctx.fill();
        obs.forEach((o) => { drawCloud(o.x, o.gy); drawTower(o.x, o.gy + GAP); });
        ctx.fillStyle = "#6b8e4e"; ctx.fillRect(0, H - 30, W, 30);
        // kite: diamond with a waving tail and string
        const { x, y } = kite, tilt = Math.max(-0.5, Math.min(0.6, (kite.vy || 0) / 700));
        ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.quadraticCurveTo(x - 60, y + 80, x - 110, H - 30); ctx.stroke();
        ctx.save(); ctx.translate(x, y); ctx.rotate(tilt);
        ctx.strokeStyle = "#dc143c"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 16);
        for (let i = 1; i <= 4; i++) ctx.lineTo(-i * 7, 16 + i * 6 + Math.sin(t * 10 + i) * 4); ctx.stroke();
        ctx.fillStyle = "#dc143c"; ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(14, 0); ctx.lineTo(0, 16); ctx.lineTo(-14, 0); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#003893"; ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(14, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(0, 16); ctx.lineTo(-14, 0); ctx.lineTo(0, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
        if (state === "over") { ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fillRect(0, 0, W, H); ctx.fillStyle = "#fff"; ctx.font = "bold 28px Inter, sans-serif"; ctx.textAlign = "center"; ctx.fillText("Kite cut!", W / 2, H / 2 - 10); ctx.font = "16px Inter, sans-serif"; ctx.fillText(`Score ${score}`, W / 2, H / 2 + 18); ctx.textAlign = "left"; }
      };
      const loop = (now) => {
        const dt = Math.min(0.033, (now - (last || now)) / 1000); last = now; t += dt;
        update(dt); draw(); raf = requestAnimationFrame(loop);
      };
      cv.addEventListener("pointerdown", (e) => { e.preventDefault(); cv.focus(); flap(); });
      cv.addEventListener("keydown", (e) => { if (e.key === " " || e.key === "ArrowUp" || e.key === "w") { e.preventDefault(); flap(); } });
      reset(); raf = requestAnimationFrame(loop);
      setTimeout(() => cv.focus(), 50);
      return () => cancelAnimationFrame(raf);
    },
  },

  yatra: {
    name: "Yatra: Kathmandu", icon: "🏍️", bg: "linear-gradient(180deg,#f2a93b,#b4541b)", w: 640, h: 520, fitContent: true,
    render(body) {
      // The game's site forbids being framed (frame-ancestors 'self'), so it opens in its own
      // screen-sized window instead of inside this one.
      const URL_ = "https://yatrakathmandu.com/";
      body.innerHTML = `<div class="game-launch">
        <div class="gl-hero"><img src="https://yatrakathmandu.com/share.jpg?v=2" alt="Yatra: Kathmandu, a motorcycle ride past Swayambhu" onerror="this.remove()"></div>
        <div class="gl-info">
          <h1>Yatra: Kathmandu</h1>
          <p class="muted">Ride a Bullet motorbike through the real streets of Kathmandu: Boudha, Swayambhu, Pashupatinath, Thamel and Asan. A Nepali bike game, free in your browser.</p>
          <div class="gl-actions"><button class="btn gl-play">▶&nbsp; Play full screen</button><a class="gl-tab" href="${URL_}" target="_blank" rel="noopener">Open in a new tab ↗</a></div>
          <p class="gl-note muted">Opens in its own window. Use the game's full-screen button or press F11 / Ctrl+Cmd+F for true full screen.</p>
        </div></div>`;
      body.querySelector(".gl-play").onclick = () => {
        const w = screen.availWidth, h = screen.availHeight;
        const win = window.open(URL_, "yatra-kathmandu", `popup,width=${w},height=${h},left=0,top=0`);
        if (!win) window.open(URL_, "_blank", "noopener"); // popup blocked: fall back to a tab
        else win.focus();
      };
    },
  },

  qa: {
    name: "QA Automation", icon: "📁", bg: "linear-gradient(180deg,#7fd1ff,#3b9cf5)", w: 1180, h: 600, fitContent: true,
    render(body) {
      const posts = C.qaPosts || [];
      body.innerHTML = `<div class="qa-folder">
        <div class="qa-head"><div><h1>QA Automation</h1><p class="muted">${posts.length} posts · Playwright, API, AI and test strategy tips to share</p></div></div>
        <div class="qa-grid">${posts.map((p, i) => `
          <button class="qa-item" data-i="${i}" title="${esc(p.title)}">
            <span class="qa-thumb"><img src="${esc(p.thumb)}" alt="" loading="lazy"><span class="qa-gif">GIF</span></span>
            <span class="qa-name">${esc(p.file.split("/").pop())}</span><span class="qa-tag muted">${esc(p.tag)}</span>
          </button>`).join("")}</div></div>
        <div class="qa-look hidden" role="dialog" aria-label="Preview">
          <div class="qa-look-media"><button class="qa-nav prev" aria-label="Previous">‹</button><img alt=""><button class="qa-nav next" aria-label="Next">›</button></div>
          <div class="qa-look-side">
            <div class="qa-look-top"><b class="qa-look-title"></b><button class="qa-close" aria-label="Close">✕</button></div>
            <span class="qa-tag muted qa-look-tag"></span>
            <label class="muted qa-cap-label">Post text</label>
            <textarea class="qa-cap" readonly></textarea>
            <div class="qa-actions"><a class="btn qa-dl" download>Download GIF</a><button class="btn ghost qa-copy">Copy post text</button></div>
          </div></div>`;
      const look = body.querySelector(".qa-look"), img = look.querySelector(".qa-look-media img"), cap = look.querySelector(".qa-cap");
      let cur = 0;
      const open = (i) => {
        cur = (i + posts.length) % posts.length; const p = posts[cur];
        img.src = p.file; img.alt = p.title;
        look.querySelector(".qa-look-title").textContent = p.title;
        look.querySelector(".qa-look-tag").textContent = p.tag;
        cap.value = p.caption;
        const dl = look.querySelector(".qa-dl"); dl.href = p.file; dl.setAttribute("download", p.file.split("/").pop());
        look.querySelector(".qa-copy").textContent = "Copy post text";
        look.classList.remove("hidden");
        look.focus();
      };
      const close = () => look.classList.add("hidden");
      body.querySelectorAll(".qa-item").forEach((b) => (b.onclick = () => open(+b.dataset.i)));
      look.querySelector(".prev").onclick = () => open(cur - 1);
      look.querySelector(".next").onclick = () => open(cur + 1);
      look.querySelector(".qa-close").onclick = close;
      look.querySelector(".qa-copy").onclick = async (e) => {
        try { await navigator.clipboard.writeText(cap.value); } catch { cap.select(); document.execCommand("copy"); }
        e.target.textContent = "Copied ✓";
      };
      look.tabIndex = -1;
      look.addEventListener("keydown", (e) => {
        if (e.key === "Escape") { e.stopPropagation(); close(); }
        if (e.key === "ArrowLeft" && e.target !== cap) open(cur - 1);
        if (e.key === "ArrowRight" && e.target !== cap) open(cur + 1);
      });
    },
  },

  settings: {
    name: "System Settings", icon: "⚙️", bg: "linear-gradient(180deg,#a0a4ab,#5d6168)", w: 640, h: 500,
    render(body) {
      const draw = () => {
        const wi = OS.wallpaper();
        body.innerHTML = `<div class="content"><h1>System Settings</h1>
          <h2>Appearance</h2>
          <div class="setting-row"><span>🌙 Dark mode</span><div class="switch ${document.body.classList.contains("dark") ? "on" : ""}" data-a="dark"></div></div>
          <h2>Wallpaper</h2>
          <div class="wall-picker">${[0, 1, 2, 3].map((n) => `<button class="wall-${n} ${n === wi ? "active" : ""}" data-w="${n}" title="${["Himalayan Sunset", "Everest Day", "Kathmandu Night", "Nepal Crimson"][n]}"></button>`).join("")}</div>
          <h2>About this Mac</h2>
          <div class="card" style="display:flex;gap:16px;align-items:center"><div class="app-icon" style="width:64px;height:64px;background:#111;color:#fff;font-weight:800">K</div>
          <div><b>${esc(C.name)}</b><div class="muted" style="font-size:12px">Web Edition · Version 1.0<br>Region: ${esc(C.location)} (NPT, UTC+5:45)<br>Owner: ${esc(displayName())}</div></div></div></div>`;
        body.querySelector('[data-a="dark"]').onclick = () => { OS.toggleDark(); draw(); };
        body.querySelectorAll("[data-w]").forEach((b) => (b.onclick = () => { OS.setWallpaper(+b.dataset.w); draw(); }));
      };
      draw();
    },
  },

  trash: {
    name: "Trash", icon: "🗑️", bg: "linear-gradient(180deg,#e6e8ec,#b8bcc4)", w: 480, h: 320,
    render(body) { body.innerHTML = `<div class="content" style="display:grid;place-items:center;height:100%;text-align:center"><div><div style="font-size:60px">🗑️</div><p class="muted">Trash is empty.<br>All the bugs were already fixed 🐞✅</p></div></div>`; },
  },
};

for (const id in APPS) APPS[id].svg = ICONS[id];

const DOCK = ["finder", "about", "projects", "safari", "mail", "notes", "terminal", "photos", "music", "weather", "calculator", "snake", "kite", "yatra", "settings", "|", "trash"];
// Desktop icons, top to bottom (then the next column)
const DESKTOP_ICONS = [["about", "👤", "About Me"], ["projects", "📁", "Projects"], ["qa", "📁", "QA Automation"], ["resume", "📄", "Resume.pdf"], ["terminal", "⌨️", "Terminal"], ["yatra", "🏍️", "Yatra"], ["snake", "🐍", "Snake"], ["kite", "🪁", "Kite Rush"]];
