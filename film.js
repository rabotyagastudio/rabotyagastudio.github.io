// Главная: каталог → компактное избранное → стоимость и контакт.
// Кейсы и просмотр изображений обслуживает app.js; их адреса сохранены.
(() => {
  const S = window.SITE, W = window.WORKS;
  const fine = matchMedia("(hover: hover) and (pointer: fine)");
  const $ = (s, r = document) => r.querySelector(s);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const caseUrl = slug => `#${slug}`;
  const pad = n => String(n).padStart(2, "0");
  const service = id => S.services.find(s => s.id === id) || {};
  const PEEK_VIDEO = {
    "shum-motion": "works/shum-motion/mode-chrome.mp4",
    "penka-identity": "works/penka-identity/motion/cups.mp4",
    "speaker-video": "works/speaker-video/video.mp4",
  };

  // Все три проекта видны одновременно; автопереключения и длинного таймлайна нет.
  const selection = [
    { slug: "torq-site", name: "Avtotoki", type: "Сайт, подбор автомобиля и заявки" },
    { slug: "penka-identity", name: "Пенка", type: "Айдентика кофейни" },
    { slug: "shum-motion", name: "Шум", type: "Моушен-айдентика фестиваля" },
  ];
  const grid = $(".featured-grid");
  selection.forEach(item => {
    const work = W.find(w => w.slug === item.slug);
    if (!work) return;
    const a = el("a", "featured-work"); a.href = caseUrl(work.slug);
    const image = new Image(); image.src = work.cover; image.alt = "";
    image.loading = "lazy"; image.decoding = "async"; image.width = 800; image.height = 600;
    const caption = el("div", "featured-caption");
    const name = el("h3"); name.textContent = item.name;
    const type = el("p"); type.textContent = item.type;
    const arrow = el("span", "featured-arrow", "↗"); arrow.setAttribute("aria-hidden", "true");
    caption.append(name, type, arrow); a.append(image, caption); grid.append(a);
  });

  // ---------- индекс всех работ ----------
  const list = $(".ix-list"), filters = $(".ix-filters");
  // концепты «Пенки» — в самом конце индекса
  const BOTTOM = ["penka-identity", "penka-print"];
  const IX = [...W.filter((w) => !BOTTOM.includes(w.slug)), ...BOTTOM.map((s) => W.find((w) => w.slug === s)).filter(Boolean)];
  $(".ix-count").textContent = IX.length;
  // name — крупно; what — что сделано; phrase — продолжение фразы курсивом; who — для кого
  const INFO = {
    "penka-identity": { name: "Пенка", what: "Айдентика", phrase: "айдентика кофейни", who: "Кофейня у дома" },
    "penka-print": { name: "Меню «Пенки»", what: "Полиграфия", phrase: "меню и карта гостя", who: "Кофейня у дома" },
    "editorial-covers": { name: "Ну типа журнал", what: "Серия обложек", phrase: "серия журнальных обложек", who: "Журнал" },
    "vnutri-social": { name: "Внутри", what: "Соцсети", phrase: "соцсети психолога", who: "Психолог" },
    "carousels": { name: "Сытно, Кубышка, Буква", what: "Карусели", phrase: "карусели для экспертов", who: "Нутрициолог, финансист, юрист" },
    "gryadka-deck": { name: "Грядка", what: "Презентация", phrase: "презентация для инвесторов", who: "Агростартап" },
    "shum-motion": { name: "Шум", what: "Моушен-айдентика", phrase: "моушен-айдентика фестиваля", who: "Фестиваль электронной музыки" },
    "speaker-video": { name: "Видеообращение", what: "Ролик для соцсетей", phrase: "ролик для бизнес-консультанта", who: "Бизнес-консультант" },
    "torq-site": { name: "Avtotoki", what: "Сайт, калькуляторы и CRM", phrase: "сайт автоэлектрики и чип-тюнинга", who: "Мастерская автоэлектрики и чип-тюнинга" },
    "yulia-sokolova": { name: "Сайт эксперта", what: "Лендинг", phrase: "лендинг с онлайн-записью", who: "Бизнес-эксперт" },
    "director-goda": { name: "Директор года", what: "Сайт", phrase: "сайт всероссийского конкурса", who: "Всероссийский конкурс" },
    "director-deck": { name: "Директор года", what: "Презентация", phrase: "презентация конкурса", who: "Всероссийский конкурс" },
  };
  const info = (w) => INFO[w.slug] || { name: w.title, what: service(w.service).short || "", phrase: (service(w.service).title || "").toLowerCase(), who: "" };
  const badgeOf = (w) => (w.concept && w.badge !== false ? `<span class="ix-badge">концепт</span>` : "");
  const arrow = `<span class="ix-arrow" aria-hidden="true">↗</span>`;
  const thumb = (w) => `<img class="ix-thumb" src="${w.cover}" alt="" loading="lazy">`;
  const rowEl = (w, inner) => {
    const li = el("li", "ix-row");
    li.dataset.service = w.service; li.dataset.cover = w.cover; li.dataset.slug = w.slug;
    li.innerHTML = `<a href="${caseUrl(w.slug)}">${inner}</a>`;
    return li;
  };
  const GROUPS = ["web", "motion", "slides", "social", "carousels", "print", "identity"];
  const GROUP_NAME = { identity: "Айдентика", social: "Соцсети", carousels: "Карусели", slides: "Презентации", print: "Полиграфия", motion: "Моушен", web: "Сайты" };
  // подача списка: «По услугам»; запасные — ?ix=italic («Фраза») и ?ix=credits («Титры»)
  const VARIANTS = ["groups", "italic", "credits"];
  let rows = [], filterId = "all";

  function buildIndex(v) {
    list.innerHTML = ""; list.dataset.v = v; rows = [];
    filters.hidden = v === "groups";
    if (v === "groups") {
      GROUPS.forEach((g) => {
        const ws = IX.filter((w) => w.service === g); if (!ws.length) return;
        const grp = el("li", "ixg", `<h3 class="ixg-name">${GROUP_NAME[g] || service(g).short}<sup>${pad(ws.length)}</sup>${g === "web" && S.websitePricing ? `<a class="ix-price-link" href="#pricing">Сайты от ${S.websitePricing.packages[0].price.toLocaleString("ru-RU")} ₽ <span aria-hidden="true">↘</span></a>` : ""}</h3>`);
        const ol = el("ol", "ixg-list");
        ws.forEach((w) => { const it = info(w); const li = rowEl(w, `${thumb(w)}<span class="v-name">${it.name}${badgeOf(w)}</span><span class="v-who">${it.who}</span>${arrow}`); ol.append(li); rows.push(li); });
        grp.append(ol); list.append(grp);
      });
    } else if (v === "italic") {
      IX.forEach((w, i) => {
        const it = info(w);
        const li = rowEl(w, `<span class="ix-num">${pad(i + 1)}</span>${thumb(w)}<span class="v-line"><span class="v-name">${it.name}</span> <span class="v-it">— ${it.phrase}</span>${badgeOf(w)}</span><span class="ix-year">${w.year || ""}</span>${arrow}`);
        list.append(li); rows.push(li);
      });
    } else {
      list.append(el("li", "v-head", `<span>Проект</span><span>Что сделано</span><span>Для кого</span><span>Год</span><span></span>`));
      IX.forEach((w) => {
        const it = info(w);
        const li = rowEl(w, `${thumb(w)}<span class="v-name">${it.name}${badgeOf(w)}</span><span class="v-what">${it.what}</span><span class="v-who">${it.who}</span><span class="ix-year">${w.year || ""}</span>${arrow}`);
        list.append(li); rows.push(li);
      });
    }
    applyFilter();
  }
  function applyFilter() { rows.forEach((li) => { li.hidden = !(list.dataset.v === "groups" || filterId === "all" || li.dataset.service === filterId); }); }

  const used = [...new Set(W.map((w) => w.service))];
  const chips = [["all", "Все"], ...S.services.filter((s) => used.includes(s.id)).map((s) => [s.id, s.short])];
  chips.forEach(([id, label], k) => {
    const b = el("button", "", label); b.type = "button"; b.setAttribute("role", "tab");
    b.setAttribute("aria-selected", k === 0 ? "true" : "false");
    b.addEventListener("click", () => {
      filters.querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", x === b ? "true" : "false"));
      filterId = id; applyFilter();
    });
    filters.append(b);
  });

  const v0 = new URLSearchParams(location.search).get("ix");
  buildIndex(VARIANTS.includes(v0) ? v0 : "groups");

  // «По услугам»: если хоть одно название не влезает рядом с «для кого», во всём списке «для кого» уходит под название
  function fitIndex() {
    if (list.dataset.v !== "groups") return;
    list.classList.remove("ix-stack");
    const tight = rows.some((li) => { const n = li.querySelector(".v-name"); return n && n.scrollWidth > n.clientWidth + 1; });
    list.classList.toggle("ix-stack", tight);
  }
  fitIndex();
  let fitRaf = 0;
  addEventListener("resize", () => { cancelAnimationFrame(fitRaf); fitRaf = requestAnimationFrame(fitIndex); });
  if (document.fonts) document.fonts.ready.then(fitIndex);

  // превью за курсором
  const peek = $(".peek"), [pa, pb] = peek.querySelectorAll("img"), pv = peek.querySelector("video");
  let front = pa, tx = 0, ty = 0, x = 0, y = 0, raf = 0, active = false, fresh = true;
  function place() {
    const w = peek.offsetWidth, h = peek.offsetHeight, gap = 36;
    let px = tx + gap; if (px + w > innerWidth - 16) px = tx - gap - w;
    let py = ty - h / 2; py = Math.max(16, Math.min(innerHeight - h - 16, py));
    return [px, py];
  }
  function loop() {
    const [px, py] = place();
    if (fresh) { x = px; y = py; fresh = false; }
    x += (px - x) * 0.14; y += (py - y) * 0.14;
    peek.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    raf = active || Math.abs(px - x) > 0.5 || Math.abs(py - y) > 0.5 ? requestAnimationFrame(loop) : 0;
  }
  function setPeek(li) {
    const vsrc = PEEK_VIDEO[li.dataset.slug];
    if (vsrc) {
      if (pv.getAttribute("src") !== vsrc) pv.src = vsrc;
      pv.play().catch(() => {});
      pv.classList.add("top"); pa.classList.remove("top"); pb.classList.remove("top");
      return;
    }
    pv.classList.remove("top"); pv.pause();
    const src = li.dataset.cover;
    if (front.getAttribute("src") === src) { front.classList.add("top"); return; }
    const back = front === pa ? pb : pa;
    back.src = src; back.classList.add("top"); front.classList.remove("top"); front = back;
  }
  list.addEventListener("pointermove", (e) => {
    if (!fine.matches) return;
    tx = e.clientX; ty = e.clientY;
    if (!raf) raf = requestAnimationFrame(loop);
  });
  // делегирование: строки пересобираются при смене подачи
  let hoverLi = null;
  const hidePeek = () => { hoverLi = null; active = false; peek.classList.remove("on"); setTimeout(() => { if (!active) pv.pause(); }, 400); };
  list.addEventListener("pointerover", (e) => {
    if (!fine.matches) return;
    const li = e.target.closest(".ix-row");
    if (!li) { if (active) hidePeek(); return; }
    if (li === hoverLi) return;
    hoverLi = li;
    if (!active) { fresh = true; tx = e.clientX; ty = e.clientY; }
    active = true; setPeek(li); peek.classList.add("on");
    if (!raf) raf = requestAnimationFrame(loop);
  });
  list.addEventListener("pointerleave", hidePeek);
  // прогреваем обложки, чтобы превью не мигало
  if (fine.matches) setTimeout(() => W.forEach((w) => { const i = new Image(); i.src = w.cover; }), 2500);

  // Светлая навигация по цвету секции под фиксированной шапкой.
  const header = $(".hd"), featured = $("#film");
  let headerRaf = 0;
  const updateHeader = () => {
    headerRaf = 0;
    const r = featured.getBoundingClientRect();
    header.classList.toggle("light", !(r.top <= 36 && r.bottom > 36));
  };
  const queueHeader = () => { if (!headerRaf) headerRaf = requestAnimationFrame(updateHeader); };
  addEventListener("scroll", queueHeader, { passive: true });
  addEventListener("resize", queueHeader);
  updateHeader();
  const jump = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const target = id && document.getElementById(id);
    if (target && !target.closest("dialog") && !$("#case").open) target.scrollIntoView({ behavior: "instant", block: "start" });
    updateHeader();
  };
  if (document.fonts) document.fonts.ready.then(jump); else jump();
  addEventListener("load", jump, { once: true });
  new MutationObserver(() => { if ($("#case").open) hidePeek(); }).observe($("#case"), { attributes: true, attributeFilter: ["open"] });
})();
