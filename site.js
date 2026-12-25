/* Add the optional portrait when a photo is supplied. */
const portfolioMedia = {
  photo: "" // TODO: assets/photo.jpg
};

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function setupNavigation() {
  const menu = document.getElementById("site-nav");
  const toggle = document.getElementById("menu-toggle");
  const mobile = window.matchMedia("(max-width: 767px)");

  function setOpen(open) {
    menu.hidden = mobile.matches && !open;
    toggle.hidden = !mobile.matches;
    toggle.setAttribute("aria-expanded", String(mobile.matches && open));
    toggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  }

  toggle.addEventListener("click", () => setOpen(menu.hidden));
  menu.addEventListener("click", (event) => {
    if (mobile.matches && event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && mobile.matches && !menu.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });
  mobile.addEventListener("change", () => setOpen(false));
  setOpen(false);
}

const theme = new URLSearchParams(location.search).get("theme");
document.documentElement.dataset.theme = ["ember", "violet", "paper"].includes(theme) ? theme : "ember";

function setupReveals() {
  if (!("IntersectionObserver" in window)) return;
  const pending = new Set();
  const targets = new IntersectionObserver(entries => {
    for (const {target, intersectionRatio} of entries) {
      if (intersectionRatio < 0.15) continue;
      if (target.id === "process") target.classList.add("process-in");
      target.classList.replace("is-pending", "is-shown");
      targets.unobserve(target);
      pending.delete(target);
    }
  }, {threshold: 0.15});
  const sections = new IntersectionObserver(entries => {
    for (const {target: section, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      sections.unobserve(section);
      if (section.id === "process") targets.observe(section);
      const indices = new Map();
      for (const el of section.querySelectorAll(".reveal, [data-reveal]")) {
        const index = indices.get(el.parentElement) || 0;
        indices.set(el.parentElement, index + 1);
        el.style.setProperty("--i", index);
        el.classList.add("reveal", "is-pending");
        pending.add(el);
        targets.observe(el);
      }
    }
  }, {rootMargin: "180px 0px"});
  if (!reducedMotion.matches) {
    document.querySelectorAll(".section").forEach(section => sections.observe(section));
  }
  document.addEventListener("focusin", event => {
    for (let el = event.target.closest(".is-pending"); el; el = el.parentElement?.closest(".is-pending")) {
      el.classList.replace("is-pending", "is-shown");
      targets.unobserve(el);
      pending.delete(el);
    }
  });
  reducedMotion.addEventListener("change", () => {
    if (!reducedMotion.matches) return;
    sections.disconnect();
    targets.disconnect();
    for (const el of pending) el.classList.replace("is-pending", "is-shown");
    pending.clear();
  });
}

function setupHeader() {
  const header = document.querySelector(".site-header");
  const fill = document.querySelector(".progress-fill");
  const links = [...document.querySelectorAll("#site-nav a[href^='#']")];
  let observedSection, currentId, scheduled = false;
  function setCurrent(id) {
    if (currentId === id) return;
    currentId = id;
    for (const link of links) {
      const current = link.hash.slice(1) === id;
      link.classList.toggle("is-current", current);
      if (current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    }
  }
  // ResizeObserver supplies these dimensions after layout, including changes when
  // deferred sections render. Scroll frames only update compositor properties.
  let pageHeight = 0, distance = 0;
  function paint() {
    scheduled = false;
    const progress = distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0;
    if (fill) fill.style.transform = "scaleX(" + progress + ")";
    header.classList.toggle("is-scrolled", scrollY > 24);
    setCurrent(distance > 0 && scrollY >= distance - 2 ? "contact" : observedSection?.id);
  }
  function schedule() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(paint);
    }
  }
  addEventListener("scroll", schedule, {passive: true});
  if ("ResizeObserver" in window) {
    const measure = new ResizeObserver(entries => {
      let headerHeight;
      for (const entry of entries) {
        const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect.height;
        if (entry.target === header) headerHeight = height;
        else pageHeight = height;
      }
      distance = Math.max(0, pageHeight - innerHeight);
      if (headerHeight) document.documentElement.style.setProperty("--header-height", headerHeight + "px");
      schedule();
    });
    measure.observe(header);
    measure.observe(document.body);
    addEventListener("resize", () => {
      distance = Math.max(0, pageHeight - innerHeight);
      schedule();
    });
  } else {
    const measure = () => {
      distance = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      document.documentElement.style.setProperty("--header-height", header.offsetHeight + "px");
      schedule();
    };
    requestAnimationFrame(measure);
    addEventListener("resize", measure);
  }

  if (!("IntersectionObserver" in window)) return;
  const intersecting = new Set();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) intersecting.add(entry.target);
      else intersecting.delete(entry.target);
    }
    observedSection = [...intersecting].at(-1);
    schedule();
  }, {rootMargin: "-12% 0px -52% 0px"});
  for (const link of links) observer.observe(document.getElementById(link.hash.slice(1)));
}

function setupSpotlights() {
  const pointer = matchMedia("(hover: hover) and (pointer: fine)");
  let frame = 0, card, x, y;
  document.addEventListener("pointermove", event => {
    if (!pointer.matches || reducedMotion.matches || event.pointerType === "touch") return;
    card = event.target.closest(".service-card, .project-card");
    x = event.clientX;
    y = event.clientY;
    if (frame || !card) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      if (!card) return;
      const bounds = card.getBoundingClientRect();
      card.style.setProperty("--mx", (x - bounds.left) + "px");
      card.style.setProperty("--my", (y - bounds.top) + "px");
    });
  }, {passive: true});
}

function setupToolChips() {
  for (const detail of document.querySelectorAll(".tool-list dd")) {
    const group = document.createElement("span");
    group.className = "marquee-group";
    for (const part of detail.textContent.split(/(,\s*)/)) {
      const item = document.createElement("span");
      item.className = part.startsWith(",") ? "chip-separator" : "tool-chip";
      item.textContent = part;
      group.append(item);
    }
    const copy = group.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    const track = document.createElement("span");
    track.className = "marquee-track";
    track.dataset.loop = "marquee";
    track.append(group, copy);
    const viewport = document.createElement("div");
    viewport.className = "marquee-window";
    viewport.tabIndex = 0;
    viewport.setAttribute("role", "group");
    viewport.setAttribute("aria-label", detail.previousElementSibling.textContent);
    viewport.append(track);
    detail.replaceChildren(viewport);
  }
}

// A single clock renders the fallback waveform and changes the illustrative exchange.
function sampleConversation() {
  const example = document.querySelector(".signal-example");
  const text = example?.querySelector(".call-example");
  if (!text) return () => {};
  const bars = [...example.querySelectorAll(".wave-bars i")];
  const waves = bars.map(bar => ({
    period: parseFloat(bar.style.getPropertyValue("--duration")) || 1200,
    phase: parseFloat(bar.style.getPropertyValue("--delay")) || 0
  }));
  text.dataset.example = text.dataset.first;
  let frame = 0, lastPaint = 0, start = 0, running = false;
  function draw(now) {
    if (!running) return;
    if (now - lastPaint >= 32) {
      lastPaint = now;
      const elapsed = now - start;
      bars.forEach((bar, i) => {
        const {period, phase} = waves[i];
        const level = 0.78 + 0.22 * Math.sin((elapsed + phase) * 2 * Math.PI / period);
        bar.style.transform = "scaleY(" + level.toFixed(3) + ")";
      });
      const time = elapsed % 3400;
      text.classList.toggle("is-changing", time >= 3030 && time < 3210);
      const exchange = Math.floor((elapsed + 190) / 3400) % 2 ? text.dataset.second : text.dataset.first;
      if (text.dataset.example !== exchange) text.dataset.example = exchange;
    }
    frame = requestAnimationFrame(draw);
  }
  return enabled => {
    if (enabled === running) return;
    running = enabled;
    if (running) {
      start = performance.now();
      frame = requestAnimationFrame(draw);
    } else {
      cancelAnimationFrame(frame);
      text.dataset.example = text.dataset.first;
      text.classList.remove("is-changing");
      bars.forEach(bar => bar.style.removeProperty("transform"));
    }
  };
}

function setupLoopBudget() {
  const loops = [...document.querySelectorAll("[data-loop]")];
  const videos = [...document.querySelectorAll(".media-slot video")];
  const visible = new Set();
  const held = new Set();
  const runSample = sampleConversation();
  const rows = [];
  let rotation = 0, timer = 0;
  const observed = new Map();
  function update() {
    clearTimeout(timer);
    const enabled = !document.hidden && !reducedMotion.matches;
    let remaining = enabled ? 2 - videos.filter(v => !v.paused && !v.ended).length : 0;
    const active = new Set();
    const allowed = el => visible.has(el) && !held.has(el) && !el.hidden;
    const choices = loops.filter(el => !rows.includes(el) && allowed(el));
    const movingRows = rows.filter(el => allowed(el) && el.classList.contains("can-scroll"));
    if (movingRows.length) {
      const offset = rotation % movingRows.length;
      choices.push(...movingRows.slice(offset), ...movingRows.slice(0, offset));
    }
    for (const el of choices) {
      const cost = el.matches(".signal-example") ? 2 : 1;
      if (remaining < cost) continue;
      active.add(el);
      remaining -= cost;
    }
    for (const el of loops) el.classList.toggle("loop-on", active.has(el));
    runSample(active.has(document.querySelector(".signal-example")));
    if (enabled && movingRows.some(el => active.has(el)) && movingRows.some(el => !active.has(el))) {
      timer = setTimeout(() => { rotation++; update(); }, 12000);
    }
  }

  if (!("IntersectionObserver" in window)) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const el = observed.get(entry.target);
      if (!el) continue;
      if (entry.isIntersecting) visible.add(el);
      else visible.delete(el);
    }
    update();
  });
  function register(el) {
    const target = el.closest(".marquee-window") || el;
    observed.set(target, el);
    observer.observe(target);
    if (!el.matches(".marquee-track, .contact-actions .primary")) return;
    const refreshHold = () => {
      const hover = matchMedia("(hover: hover)").matches && target.matches(":hover");
      if (target.matches(":focus-within") || hover) held.add(el);
      else held.delete(el);
      update();
    };
    for (const event of ["pointerenter","pointerleave","focusin","focusout"]) {
      target.addEventListener(event, () => requestAnimationFrame(refreshHold));
    }
  }

  loops.forEach(register);

  function measureTracks() {
    const overflow = rows.map(row => {
      // The first group's unwrapped chip widths determine whether a row needs to travel.
      const group = row.firstElementChild;
      const chips = [...group.querySelectorAll(".tool-chip")];
      const style = getComputedStyle(group);
      const gap = parseFloat(style.columnGap) || 0;
      const natural = chips.reduce((sum, chip) => sum + chip.offsetWidth, 0) + gap * (chips.length - 1);
      return natural > row.parentElement.clientWidth + 1;
    });
    rows.forEach((row, index) => {
      row.classList.toggle("can-scroll", overflow[index]);
      row.parentElement.tabIndex = overflow[index] && !reducedMotion.matches ? 0 : -1;
    });
    update();
  }
  const nearTools = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    nearTools.disconnect();
    setupToolChips();
    rows.push(...document.querySelectorAll(".marquee-track"));
    loops.push(...rows);
    rows.forEach(register);
    if ("ResizeObserver" in window) {
      const resize = new ResizeObserver(measureTracks);
      rows.forEach(row => resize.observe(row.parentElement));
    } else addEventListener("resize", measureTracks);
    document.fonts?.addEventListener("loadingdone", measureTracks);
    measureTracks();
  }, {rootMargin: "500px 0px"});
  nearTools.observe(document.getElementById("stack"));
  for (const video of videos) {
    for (const event of ["play","pause","ended","error"]) video.addEventListener(event, update);
  }
  document.addEventListener("visibilitychange", update);
  reducedMotion.addEventListener("change", measureTracks);
}

function loadPortrait() {
  const photo = document.getElementById("profile-photo");
  if (!photo || !portfolioMedia.photo) return;
  photo.addEventListener("error", () => { photo.hidden = true; }, { once: true });
  photo.src = portfolioMedia.photo;
  photo.hidden = false;
}

const videoChecks = new Map();
function videoAvailable(path) {
  if (!path) return Promise.resolve(false);
  if (videoChecks.has(path)) return videoChecks.get(path);

  // Local file previews cannot fetch HEAD responses. The media element can read metadata.
  const check = location.protocol === "file:"
    ? new Promise((resolve) => {
        const probe = document.createElement("video");
        probe.preload = "metadata";
        function finish(available) {
          probe.onloadedmetadata = probe.onerror = null;
          probe.removeAttribute("src");
          probe.load();
          resolve(available);
        }
        probe.onloadedmetadata = () => finish(true);
        probe.onerror = () => finish(false);
        probe.src = path;
      })
    : fetch(path, { method: "HEAD" })
        .then((response) => response.ok
          && !response.headers.get("content-type")?.includes("text/html")
          && Number(response.headers.get("content-length")) <= 10_000_000)
        .catch(() => false);

  videoChecks.set(path, check);
  return check;
}

async function loadDemo(slot, visible) {
  const player = slot.querySelector("video");
  const card = slot.closest("article, li");
  const watch = card?.querySelector("[data-watch]");
  const isHero = slot.hasAttribute("data-hero");
  const label = player.getAttribute("aria-label");
  let fallback = slot.querySelector(".media-fallback");
  if (!fallback) {
    fallback = document.createElement("div");
    fallback.className = "media-fallback";
    fallback.textContent = "Illustrated walkthrough";
    fallback.hidden = true;
    slot.prepend(fallback);
  }
  const poster = slot.querySelector(".demo-poster");
  const example = isHero ? slot.querySelector(".signal-example") : null;
  function showExample() {
    if (!example) return;
    if (poster) poster.hidden = true;
    fallback.hidden = false;
    for (const child of fallback.children) child.toggleAttribute("hidden", child !== example);
  }
  const hasPoster = () => Boolean(poster?.naturalWidth);
  if (poster) {
    const updatePoster = () => {
      if ((example && !example.hidden) || !player.hidden) return;
      poster.hidden = !hasPoster();
      fallback.hidden = hasPoster();
    };
    poster.addEventListener("load", updatePoster, { once: true });
    poster.addEventListener("error", updatePoster, { once: true });
    if (poster.complete) updatePoster();
  }

  if (!await videoAvailable(slot.dataset.video)) {
    showExample();
    return;
  }
  player.preload = "none";
  player.muted = true;
  player.playsInline = true;
  player.loop = !reducedMotion.matches;
  player.controls = true;
  player.hidden = true;
  player.tabIndex = 0;
  if (hasPoster()) player.poster = poster.src;
  player.src = slot.dataset.video;

  const play = document.createElement("button");
  play.className = "demo-play";
  play.type = "button";
  play.textContent = "Play walkthrough";
  play.setAttribute("aria-label", "Play " + label);
  slot.append(play);
  const pendingLabel = fallback.querySelector("small");
  if (pendingLabel) pendingLabel.hidden = true;

  function showPlayer() {
    fallback.hidden = true;
    if (poster) poster.hidden = true;
    player.hidden = false;
    play.hidden = true;
  }

  function showPreview() {
    player.hidden = true;
    play.hidden = false;
    if (poster) poster.hidden = poster.complete && !hasPoster();
    fallback.hidden = hasPoster();
  }

  async function start(focusPlayer) {
    showPlayer();
    if (focusPlayer) player.focus();
    try {
      await player.play();
    } catch {
      if (!player.error && player.paused) showPreview();
    }
  }

  player.addEventListener("error", () => {
    showPreview();
    play.hidden = true;
    if (pendingLabel) pendingLabel.hidden = false;
    if (watch) watch.hidden = true;
    showExample();
  });
  play.addEventListener("click", () => start(true));
  if (watch) {
    watch.hidden = false;
    watch.addEventListener("click", () => start(true));
  }
  reducedMotion.addEventListener("change", () => {
    player.loop = !reducedMotion.matches;
    if (reducedMotion.matches) player.pause();
  });
  const desktopPreview = window.matchMedia("(min-width: 768px)").matches;
  if (isHero && desktopPreview && !document.hidden && !reducedMotion.matches && visible()) {
    await start(false);
  }
}

function setupDemos() {
  const slots = [...document.querySelectorAll(".media-slot[data-demo]")];
  const initialized = new WeakSet();
  const ratios = new WeakMap();
  let activePlayer;

  function updateSlot(slot, ratio) {
    ratios.set(slot, ratio);
    if (!ratio) {
      const player = slot.querySelector("video");
      if (!player.paused) player.pause();
      return;
    }
    const halfVisible = () => ratios.get(slot) >= 0.5;
    if (initialized.has(slot) || (slot.hasAttribute("data-hero") && !halfVisible())) return;
    initialized.add(slot);
    loadDemo(slot, halfVisible);
  }

  for (const slot of slots) {
    const player = slot.querySelector("video");
    player.addEventListener("play", () => {
      if (player.paused) return;
      if (document.hidden || slot.closest("details:not([open])")) {
        player.pause();
        return;
      }
      if (activePlayer && activePlayer !== player) activePlayer.pause();
      activePlayer = player;
    });
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) activePlayer?.pause();
  });

  const details = [...new Set(slots.map(slot => slot.closest("details")).filter(Boolean))];
  if (!("IntersectionObserver" in window)) {
    let frame;
    function measure() {
      frame = 0;
      for (const slot of slots) {
        const rect = slot.getBoundingClientRect();
        const height = Math.max(0, Math.min(innerHeight, rect.bottom) - Math.max(0, rect.top));
        const width = Math.max(0, Math.min(innerWidth, rect.right) - Math.max(0, rect.left));
        const area = rect.width * rect.height;
        updateSlot(slot, area && !slot.closest("details:not([open])") ? width * height / area : 0);
      }
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure); };
    addEventListener("scroll", schedule, {passive: true});
    addEventListener("resize", schedule);
    details.forEach(group => group.addEventListener("toggle", schedule));
    schedule();
    return;
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const open = !entry.target.closest("details:not([open])");
      updateSlot(entry.target, open && entry.isIntersecting ? entry.intersectionRatio : 0);
    }
  }, {threshold: [0, 0.01, 0.5]});
  for (const slot of slots) {
    if (!slot.closest("details:not([open])")) observer.observe(slot);
  }
  for (const group of details) {
    group.addEventListener("toggle", () => {
      for (const slot of group.querySelectorAll(".media-slot[data-demo]")) {
        if (group.open) observer.observe(slot);
        else {
          observer.unobserve(slot);
          updateSlot(slot, 0);
        }
      }
    });
  }
}

setupNavigation();
setupHeader();
setupReveals();
setupLoopBudget();
setupSpotlights();
loadPortrait();
setupDemos();
