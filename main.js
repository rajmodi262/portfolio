const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fine = matchMedia("(pointer: fine)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mouse = { x: innerWidth / 2, y: innerHeight / 2, active: false };
addEventListener("mousemove", e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.active = true; mouse.t = performance.now(); });
let still = calm; // true while motion is paused

/* ---------- the hero letters drop in ---------- */
function startHero() {
  $$(".split .ch").forEach((c, i) => {
    c.style.animationDelay = i * 0.07 + "s"; c.classList.add("in");
    c.addEventListener("animationend", () => c.classList.remove("in"), { once: true }); // free transform for the mouse effect
  });
}

/* ---------- split hero name into letters that react to the mouse ---------- */
$$(".split").forEach(el => {
  const host = el.querySelector("em") || el;
  host.innerHTML = [...host.textContent].map(c => `<span class="ch">${c}</span>`).join("");
});
$(".hero-name .first .ch:last-child").classList.add("swash"); // calligraphic J
if (!calm) startHero();
function paintLetters() {
  // Each letter carries its own slice of the parent's gradient, so transforms don't break the colour.
  $$(".split").forEach(el => {
    // Save the gradient once: after the first call the parent's own background is "none".
    const bg = el.dataset.bg ??= getComputedStyle(el).backgroundImage;
    const pr = el.getBoundingClientRect(), pad = parseFloat(getComputedStyle(el).fontSize) * .5;
    $$(".ch", el).forEach(c => {
      // Gradient spans the word plus a margin, so swashes past the word's edge don't wrap to the other colour.
      const x = c.getBoundingClientRect().left - pr.left;
      Object.assign(c.style, { backgroundImage: bg, backgroundSize: `${pr.width + 2 * pad}px 100%`, backgroundPosition: `${-x - pad}px 0`,
        backgroundRepeat: "no-repeat", webkitBackgroundClip: "text", backgroundClip: "text", color: "transparent", webkitTextFillColor: "transparent" });
    });
    el.style.background = "none";
  });
}
document.fonts.ready.then(paintLetters);
if (fine && !calm) {
  const letters = $$(".split .ch");
  const hero = $(".hero"), photo = $(".hero-photo");
  hero.addEventListener("mousemove", () => {
    // Parallax: photo drifts against the mouse, the name drifts with it, so the layers separate.
    const dx = mouse.x / innerWidth - .5, dy = mouse.y / innerHeight - .5;
    photo?.style.setProperty("--px", -dx * 30 + "px"); photo?.style.setProperty("--py", -dy * 16 + "px");
    hero.style.setProperty("--nx", dx * 18 + "px"); hero.style.setProperty("--ny", dy * 10 + "px");
    letters.forEach(c => {
      const r = c.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      const d = Math.hypot(mouse.x - cx, mouse.y - cy), f = clamp(1 - d / 360, 0, 1);
      c.style.transform = `translateY(${-f * 34}px) rotate(${(mouse.x - cx) / 40 * f}deg) scale(${1 + f * .06})`;
    });
  });
  $(".hero").addEventListener("mouseleave", () => letters.forEach(c => (c.style.transform = "")));
}

/* ---------- typed terminal line ---------- */
const lines = ["python agents.py --read-news", "SELECT insight FROM data;", "npm test   # 68 passed", "git push origin main"];
(function type(li = 0, ci = 0, del = false) {
  const el = $("#typed"), s = lines[li];
  if (calm) { el.textContent = s; return; }
  if (still) return setTimeout(() => type(li, ci, del), 500);
  el.textContent = s.slice(0, ci);
  if (!del && ci === s.length) return setTimeout(() => type(li, ci, true), 1600);
  if (del && ci === 0) return setTimeout(() => type((li + 1) % lines.length, 0, false), 300);
  setTimeout(() => type(li, ci + (del ? -1 : 1), del), del ? 30 : 65);
})();

/* ---------- skills ---------- */
// [name, simple-icons slug or "" for a letter badge, colour, where it was used]
const skills = [
  ["Python", "python", "3776AB", "Every data project · Skoda"],
  ["LangGraph", "langchain", "1C3C3C", "Phantom Hunter"],
  ["PostgreSQL", "postgresql", "4169E1", "Verita · Keystone"],
  ["DuckDB", "duckdb", "FFC107", "PharmaTarget · Verita"],
  ["pandas", "pandas", "150458", "PharmaTarget · Skoda"],
  ["scikit-learn", "scikitlearn", "F7931E", "PharmaTarget"],
  ["FastAPI", "fastapi", "009688", "Verita · Phantom Hunter"],
  ["React", "react", "61DAFB", "Verita · Phantom Hunter"],
  ["TypeScript", "typescript", "3178C6", "Keystone · Verita"],
  ["Docker", "docker", "2496ED", "Verita · Keystone"],
  ["Power BI", "", "F2C811", "Phantom Hunter"],
  ["Spring Boot", "springboot", "6DB33F", "SnapPark"],
  ["Next.js", "nextdotjs", "000000", "Keystone"],
  ["Three.js", "threedotjs", "000000", "Phantom Hunter"],
  ["Prisma", "prisma", "2D3748", "Keystone"],
  ["Tailwind CSS", "tailwindcss", "06B6D4", "Keystone · PharmaTarget"],
  ["GitHub Actions", "githubactions", "2088FF", "Keystone · PharmaTarget"],
  ["Git", "git", "F05032", "Every project"],
];
const logo = ([name, slug, color]) => slug
  ? `<img src="https://cdn.simpleicons.org/${slug}/${color}" alt="" loading="lazy">`
  : `<span style="font:600 12px var(--mono);color:#7A5F00">${name.split(" ").map(w => w[0]).join("")}</span>`;
const chip = s => `<span class="chip" title="Used in: ${s[3]}">${logo(s)}${s[0]}</span>`;
const half = skills.length / 2;
const row1 = skills.slice(0, half).map(chip).join(""), row2 = skills.slice(half).map(chip).join("");
$("#track").innerHTML = row1 + row1;   // doubled so the loop is seamless
$("#track2").innerHTML = row2 + row2;

/* ---------- reveal, counters, scramble ---------- */
const countUp = el => {
  const to = +el.dataset.to, dec = +(el.dataset.dec || 0), t0 = performance.now();
  (function f(now) {
    const p = clamp((now - t0) / 1600, 0, 1), v = to * (1 - Math.pow(1 - p, 4));
    el.textContent = v.toLocaleString("en-US", { minimumFractionDigits: dec, maximumFractionDigits: dec });
    if (p < 1) requestAnimationFrame(f);
  })(t0);
};
const glyphs = "!<>-_\\/[]{}=+*^?#01";
const scramble = el => {
  const final = el.textContent; let frame = 0;
  const id = setInterval(() => {
    el.textContent = [...final].map((c, i) => (i < frame / 2 || c === " " ? c : glyphs[Math.random() * glyphs.length | 0])).join("");
    if (++frame / 2 > final.length) { clearInterval(id); el.textContent = final; }
  }, 28);
};
const io = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  const t = e.target;
  t.classList.add("in");
  if (!calm) {
    if (t.classList.contains("scramble")) scramble(t);
    $$(".count", t).forEach(countUp);
  } else $$(".count", t).forEach(c => (c.textContent = (+c.dataset.to).toLocaleString("en-US", { minimumFractionDigits: +(c.dataset.dec || 0) })));
  io.unobserve(t);
}), { threshold: 0.15 });
$$(".reveal, .scramble").filter(el => !el.matches(".title, .big")).forEach(el => io.observe(el));
// Headings start fully clipped, which the observer counts as never visible, so watch their container instead.
const headIo = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  $$(":scope > .title.reveal, :scope > .big.reveal", e.target).forEach(h => h.classList.add("in"));
  headIo.unobserve(e.target);
}), { rootMargin: "0px 0px -15% 0px" });
new Set($$(".title.reveal, .big.reveal").map(h => h.parentElement)).forEach(p => headIo.observe(p));

/* ---------- tilt + spotlight, magnetic buttons, cursor ---------- */
if (fine && !calm) {
  document.addEventListener("mousemove", e => {
    const t = e.target.closest(".tilt");
    if (!t) return;
    const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    t.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 8}deg) rotateY(${(x - 0.5) * 10}deg)`;
    t.style.setProperty("--mx", x * 100 + "%"); t.style.setProperty("--my", y * 100 + "%");
  });
  document.addEventListener("mouseout", e => {
    const t = e.target.closest(".tilt");
    if (t && !t.contains(e.relatedTarget)) t.style.transform = "";
  });
  $$(".magnetic").forEach(b => {
    b.addEventListener("mousemove", e => {
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .3}px,${(e.clientY - r.top - r.height / 2) * .4}px)`;
    });
    b.addEventListener("mouseleave", () => (b.style.transform = ""));
  });
  const ring = $(".cursor"), pos = { x: mouse.x, y: mouse.y };
  (function follow() {
    pos.x += (mouse.x - pos.x) * .18; pos.y += (mouse.y - pos.y) * .18;
    ring.style.transform = `translate(${pos.x}px,${pos.y}px)`;
    requestAnimationFrame(follow);
  })();
  document.addEventListener("mouseover", e => ring.classList.toggle("big", !!e.target.closest("a,button,.chip,input")));
}

/* ---------- live-app preview over each card's picture (mouse only) ---------- */
if (fine) {
  const peek = $(".peek"), img = $("img", peek), label = $(".peek-bar span", peek), at = { x: 0, y: 0 };
  $$(".px[data-shot] .px-art").forEach(art => {
    const card = art.closest(".px");
    art.addEventListener("mouseenter", () => { img.src = card.dataset.shot; label.textContent = card.dataset.url; peek.classList.add("on"); });
    art.addEventListener("mouseleave", () => peek.classList.remove("on"));
    art.addEventListener("click", () => open("https://" + card.dataset.url, "_blank", "noopener"));
    art.style.cursor = "pointer";
  });
  (function move() {
    at.x += (mouse.x - at.x) * .2; at.y += (mouse.y - at.y) * .2;
    peek.style.left = at.x + "px"; peek.style.top = at.y + "px";
    requestAnimationFrame(move);
  })();
}

/* ---------- scroll: progress bar, hide nav, active link, stacking cards ---------- */
const links = $$(".nav nav a"), sections = ["about", "work", "experience", "terminal", "contact"].map(id => document.getElementById(id));
const cards = $$(".px");
function onScroll() {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  $("#prog").style.transform = `scaleX(${y / max})`;
  let cur = "top";
  sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .45) cur = s.id; });
  if (y >= max - 4) cur = "contact";
  links.forEach(a => a.classList.toggle("active", a.getAttribute("href") === "#" + cur));
  if (innerWidth > 560) cards.forEach((c, i) => {
    const next = cards[i + 1];
    if (!next) return;
    const gap = next.getBoundingClientRect().top - c.getBoundingClientRect().top;
    const p = clamp(1 - gap / c.offsetHeight, 0, 1);
    c.style.transform = `scale(${1 - p * .06})`;
    c.style.filter = `brightness(${1 - p * .15})`;
  });
}
addEventListener("scroll", () => requestAnimationFrame(onScroll), { passive: true });
onScroll();

/* ---------- background network that reacts to the mouse ---------- */
const cv = $("#net"), ctx = cv.getContext("2d");
const cols = ["#6366F1", "#14B8A6", "#F87171", "#A5B4FC"];
let W, H, pts = [];
function sizeNet() {
  const d = devicePixelRatio || 1;
  W = innerWidth; H = innerHeight;
  cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
  const n = Math.min(80, Math.round(W * H / 20000));
  pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H,
    vx: (Math.random() - .5) * .3, vy: (Math.random() - .5) * .3, r: 1.5 + Math.random() * 3.5, c: cols[Math.random() * 4 | 0] }));
}
function drawNet() {
  ctx.clearRect(0, 0, W, H);
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    if (!calm) {
      const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
      if (mouse.active && d < 120) { p.x += dx / d * 1.2; p.y += dy / d * 1.2; } // gently pushed away by the cursor
      p.x += p.vx; p.y += p.vy;
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;
    }
    for (let j = i + 1; j < pts.length; j++) {
      const q = pts[j], d = Math.hypot(p.x - q.x, p.y - q.y);
      if (d < 150) { ctx.strokeStyle = `rgba(100,116,139,${.15 * (1 - d / 150)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
    }
    const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
    if (mouse.active && dm < 200) { ctx.strokeStyle = `rgba(99,102,241,${.35 * (1 - dm / 200)})`; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke(); }
    ctx.globalAlpha = .55; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  }
}
addEventListener("resize", () => { sizeNet(); paintLetters(); drawNet(); });
sizeNet(); drawNet();
// The dots move only while the mouse does, so the page is calm to read (and phones never redraw it).
if (!calm && fine) (function netLoop(now) { if (!still && mouse.active && now - mouse.t < 3000) drawNet(); requestAnimationFrame(netLoop); })(0);

/* ---------- animated project art ---------- */
const arts = {
  // Phantom Hunter: rotating globe with pulsing project sites
  globe(c, w, h, t) {
    const R = Math.min(w, h) * .36, cx = w / 2, cy = h / 2, rot = t * .25;
    c.fillStyle = "rgba(99,102,241,.08)"; c.beginPath(); c.arc(cx, cy, R * 1.25, 0, 7); c.fill();
    for (let lat = -75; lat <= 75; lat += 15) for (let lon = 0; lon < 360; lon += 12) {
      const la = lat * Math.PI / 180, lo = lon * Math.PI / 180 + rot, z = Math.cos(la) * Math.cos(lo);
      c.fillStyle = z > 0 ? `rgba(165,180,252,${.25 + z * .6})` : "rgba(165,180,252,.08)";
      c.beginPath(); c.arc(cx + Math.cos(la) * Math.sin(lo) * R, cy - Math.sin(la) * R, z > 0 ? 1.6 : 1, 0, 7); c.fill();
    }
    [[20, 80], [35, 10], [-10, 140], [50, 250], [5, 200], [28, 300], [-25, 40], [40, 120]].forEach(([lat, lon], i) => {
      const la = lat * Math.PI / 180, lo = lon * Math.PI / 180 + rot, z = Math.cos(la) * Math.cos(lo);
      if (z <= 0) return;
      const x = cx + Math.cos(la) * Math.sin(lo) * R, y = cy - Math.sin(la) * R, pulse = (t * .8 + i * .3) % 1;
      c.strokeStyle = `rgba(251,113,133,${1 - pulse})`; c.beginPath(); c.arc(x, y, 4 + pulse * 16, 0, 7); c.stroke();
      c.fillStyle = "#FB7185"; c.beginPath(); c.arc(x, y, 3.5, 0, 7); c.fill();
    });
  },
  // Verita: accounts orbiting a hub, with one flagged as suspicious
  graph(c, w, h, t) {
    const cx = w / 2, cy = h / 2, n = 11, flag = Math.floor(t / 2.2) % n;
    const nodes = Array.from({ length: n }, (_, i) => {
      const r = Math.min(w, h) * (.18 + (i % 3) * .09), a = i / n * Math.PI * 2 + t * (.15 + (i % 3) * .05);
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r * .8];
    });
    c.setLineDash([5, 6]); c.lineDashOffset = -t * 30;
    nodes.forEach(([x, y], i) => {
      c.strokeStyle = i === flag ? "rgba(220,38,38,.7)" : "rgba(217,119,6,.35)";
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(x, y); c.stroke();
      if (i % 4 === 0) { const [x2, y2] = nodes[(i + 3) % n]; c.strokeStyle = "rgba(217,119,6,.18)"; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); }
    });
    c.setLineDash([]);
    nodes.forEach(([x, y], i) => {
      if (i === flag) { const p = (t * 1.5) % 1; c.strokeStyle = `rgba(220,38,38,${1 - p})`; c.beginPath(); c.arc(x, y, 9 + p * 18, 0, 7); c.stroke(); }
      c.fillStyle = i === flag ? "#DC2626" : "#fff"; c.strokeStyle = "#D97706"; c.lineWidth = 2;
      c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); c.stroke(); c.lineWidth = 1;
    });
    c.fillStyle = "#D97706"; c.beginPath(); c.arc(cx, cy, 14, 0, 7); c.fill();
  },
  // PharmaTarget: shifting bar chart with a scan line picking out the top bar
  bars(c, w, h, t) {
    const n = 14, gap = 8, bw = (w * .72 - gap * (n - 1)) / n, x0 = w * .14, base = h * .82, scan = (t * .25 % 1) * n | 0;
    c.strokeStyle = "rgba(37,99,235,.25)"; c.setLineDash([4, 6]); c.beginPath(); c.moveTo(x0, h * .4); c.lineTo(w * .86, h * .4); c.stroke(); c.setLineDash([]);
    for (let i = 0; i < n; i++) {
      const bh = h * (.18 + .3 * (.5 + .5 * Math.sin(t * 1.2 + i * .7)) + .12 * Math.sin(i * 1.3));
      c.fillStyle = i === scan ? "#E8735A" : `rgba(37,99,235,${.35 + i / n * .5})`;
      c.beginPath(); c.roundRect(x0 + i * (bw + gap), base - bh, bw, bh, 4); c.fill();
    }
    c.fillStyle = "rgba(37,99,235,.6)"; c.fillRect(x0, base + 6, w * .72, 2);
  },
  // Keystone: rotating wireframe building with a conflict marker
  building(c, w, h, t) {
    const cx = w / 2, cy = h * .58, s = Math.min(w, h) * .2, a = t * .4, tilt = .5;
    const P = (x, y, z) => { const X = x * Math.cos(a) - z * Math.sin(a), Z = x * Math.sin(a) + z * Math.cos(a); return [cx + X * s, cy - y * s + Z * s * tilt * .5]; };
    const floors = [[1.2, 0, .8], [1, .8, .7], [.7, 1.6, .5]];
    floors.forEach(([wd, y0, dp], k) => {
      const y1 = y0 + .8, v = [[-wd, y0, -dp], [wd, y0, -dp], [wd, y0, dp], [-wd, y0, dp], [-wd, y1, -dp], [wd, y1, -dp], [wd, y1, dp], [-wd, y1, dp]].map(p => P(...p));
      c.strokeStyle = `rgba(5,150,105,${.5 + k * .15})`; c.lineWidth = 1.4;
      [[0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [5, 6], [6, 7], [7, 4], [0, 4], [1, 5], [2, 6], [3, 7]].forEach(([i, j]) => { c.beginPath(); c.moveTo(...v[i]); c.lineTo(...v[j]); c.stroke(); });
    });
    const [mx, my] = P(1, 1.2, .7), p = (t * 1.2) % 1;
    c.strokeStyle = `rgba(232,115,90,${1 - p})`; c.beginPath(); c.arc(mx, my, 6 + p * 18, 0, 7); c.stroke();
    c.fillStyle = "#E8735A"; c.beginPath(); c.arc(mx, my, 5, 0, 7); c.fill();
    c.font = "12px JetBrains Mono"; c.fillText("30 MPa ≠ 25 MPa", mx + 14, my - 8); c.lineWidth = 1;
  },
  // SnapPark: bays get claimed; when two drivers race for one, only one wins
  parking(c, w, h, t, st) {
    const cols = 6, rows = 4, bw = w * .11, bh = h * .14, gx = (w - cols * bw) / (cols + 1), gy = (h - rows * bh) / (rows + 1);
    st.bays ??= Array.from({ length: cols * rows }, () => ({ s: 0, k: 0 }));
    st.bays.forEach(b => { if (b.k > 0 && --b.k === 0) b.s = b.s === 1 ? 2 : 0, b.k = b.s === 2 ? 150 + Math.random() * 250 | 0 : 0; });
    if (Math.random() < .03) { const free = st.bays.filter(b => !b.s); if (free.length) Object.assign(free[Math.random() * free.length | 0], { s: 1, k: 50 }); }
    st.bays.forEach((b, i) => {
      const x = gx + (i % cols) * (bw + gx), y = gy + (i / cols | 0) * (bh + gy);
      c.strokeStyle = "rgba(124,58,237,.35)"; c.lineWidth = 1.5;
      c.fillStyle = b.s === 2 ? "rgba(124,58,237,.75)" : "rgba(255,255,255,.6)";
      c.beginPath(); c.roundRect(x, y, bw, bh, 6); c.fill(); c.stroke();
      if (b.s === 1) {
        const p = 1 - b.k / 50;
        c.fillStyle = "#7C3AED"; c.beginPath(); c.arc(x + bw / 2 - 14 + p * 14, y + bh / 2, 5, 0, 7); c.fill();
        c.fillStyle = `rgba(232,115,90,${1 - p})`; c.beginPath(); c.arc(x + bw / 2 + 14 + p * 10, y + bh / 2, 5, 0, 7); c.fill();
      }
    });
    c.lineWidth = 1;
  },
};
$$("canvas[data-art]").forEach(cvs => {
  const c = cvs.getContext("2d"), fn = arts[cvs.dataset.art], st = {};
  let visible = false, w = 0, h = 0, drawn = false;
  const fit = () => { const d = devicePixelRatio || 1; w = cvs.clientWidth; h = cvs.clientHeight; cvs.width = w * d; cvs.height = h * d; c.setTransform(d, 0, 0, d, 0, 0); drawn = false; };
  new ResizeObserver(fit).observe(cvs);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(cvs);
  (function loop(now) {
    if (visible && w && !(still && drawn)) { c.clearRect(0, 0, w, h); fn(c, w, h, calm ? 2 : now / 1000, st); drawn = true; }
    requestAnimationFrame(loop);
  })(0);
});

/* ---------- contact box: soft colour blobs that follow the mouse ---------- */
(function cta() {
  const cvs = $("#ctaCanvas"), c = cvs.getContext("2d"), box = cvs.parentElement;
  const blobs = [["99,102,241", .2, .3], ["45,212,191", .8, .7], ["248,113,113", .5, .5]];
  let tx = .5, ty = .5, seen = false, drawn = false;
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(box);
  box.addEventListener("mousemove", e => { const r = box.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; });
  (function draw(now) {
    requestAnimationFrame(draw);
    if (!seen || (still && drawn)) return;
    drawn = true;
    const w = cvs.width = box.clientWidth, h = cvs.height = box.clientHeight, t = now / 1000;
    blobs.forEach(([rgb, bx, by], i) => {
      const x = w * (bx + (tx - .5) * (.2 + i * .1) + Math.sin(t * .5 + i) * .05), y = h * (by + (ty - .5) * .2 + Math.cos(t * .4 + i) * .06), r = Math.max(w, h) * .35;
      const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},.22)`); g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g; c.fillRect(0, 0, w, h);
    });
  })(0);
})();

/* ---------- copy email ---------- */
function toast(msg) {
  const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.append(t);
  requestAnimationFrame(() => t.classList.add("show"));
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 500); }, 1800);
}
function copyMail() {
  const mail = "rajmodi262@gmail.com";
  // In-app browsers (e.g. LinkedIn's) often block the Clipboard API, so fall back to the old copy command, then to mailto.
  const legacyCopy = () => {
    const t = Object.assign(document.createElement("textarea"), { value: mail });
    document.body.append(t); t.select();
    const ok = document.execCommand("copy"); t.remove(); return ok;
  };
  (navigator.clipboard ? navigator.clipboard.writeText(mail) : Promise.reject())
    .then(() => toast("Email copied ✓"), () => legacyCopy() ? toast("Email copied ✓") : (location.href = "mailto:" + mail));
}
$$("#copyMail, #popCopy").forEach(b => b.addEventListener("click", copyMail));

/* ---------- contact card under the "Let's talk" button ---------- */
{
  const btn = $(".nav-cta"), pop = $("#contactPop");
  const show = open => { pop.hidden = !open; btn.setAttribute("aria-expanded", open); if (open) $("a", pop).focus({ preventScroll: true }); };
  btn.addEventListener("click", e => { e.preventDefault(); show(pop.hidden); });
  document.addEventListener("click", e => { if (!pop.hidden && !pop.contains(e.target) && !btn.contains(e.target)) show(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !pop.hidden) { show(false); btn.focus(); } });
}

/* ---------- interactive terminal ---------- */
const out = $("#termBody"), input = $("#termInput");
const projects = {
  "phantom-hunter": "Phantom Hunter: AI agents read 2,678 news articles into a table of 398 data-centre projects. Rule checks caught 98.5% of 5,301 planted errors. Team of four; every commit in the public code is from my account.\n<a href='https://github.com/rajmodi262/phantom-hunter' target='_blank'>github.com/rajmodi262/phantom-hunter</a>",
  "verita": "Verita v2: LightGBM on 5.08M synthetic payments (IBM data), 50.3% F1 vs 7.3% for tuned rules. LLM case reports under a checker that caught 2,437 of 2,438 planted errors.\n<a href='https://github.com/rajmodi262/verita-v2' target='_blank'>github.com/rajmodi262/verita-v2</a>",
  "pharmatarget": "PharmaTarget: 80M rows (39 GB) of Medicare data into 1.38M prescribers. My list of doctors to visit won 1.19x the market-share gains of the usual list.\n<a href='https://github.com/rajmodi262/pharmatarget' target='_blank'>github.com/rajmodi262/pharmatarget</a>",
  "keystone": "Keystone: finds values that disagree between building specs and drawings. Next.js, tRPC, Prisma, 68 tests.\n<a href='https://keystone-app-two.vercel.app' target='_blank'>keystone-app-two.vercel.app</a>",
  "snappark": "SnapPark: Spring Boot parking service. A test with 32 requests at once checks that two drivers never get the same bay.\n<a href='https://github.com/rajmodi262/snappark-spring' target='_blank'>github.com/rajmodi262/snappark-spring</a>",
};
const cmds = {
  help: () => "<span class='t-hi'>Commands</span>\n  about        who I am\n  projects     list my projects\n  cat <name>   details, e.g. cat verita\n  skills       my toolkit\n  experience   work so far\n  contact      how to reach me\n  resume       open my résumé\n  cgpa         my grades\n  internship   dates and roles\n  play         catch the planted error\n  hire         you know you want to\n  clear        clean the screen",
  about: () => "Raj Modi. Final-year B.Tech CSE (AI and Data Science), MIT-WPU Pune, CGPA 8.22.\nI build AI agents, data platforms and web apps, and test them until the numbers hold up.",
  whoami: () => "a visitor with excellent taste in portfolios",
  projects: () => Object.keys(projects).map((k, i) => `  0${i + 1}  <span class='t-hi'>${k}</span>`).join("\n") + "\n<span class='t-dim'>Type cat &lt;name&gt; for details.</span>",
  ls: () => cmds.projects(),
  skills: () => "ML:      scikit-learn, LightGBM, XGBoost, SHAP\nAI:      LangGraph, RAG, MCP, Gemini, Groq, Ollama\nData:    SQL, DuckDB, pandas, Power BI, Excel\nWeb:     React, TypeScript, Next.js, FastAPI, Spring Boot\nOps:     Docker, GitHub Actions, Vercel",
  experience: () => "Sep 2025 to Feb 2026  Skoda Auto VW India, VW Group Academy, Pune\n  Room booking tool in a team of three: 1,224 of 1,243 bookings placed (98.5%).\n  Owned the utilisation analytics module.",
  contact: () => "email     <a href='mailto:rajmodi262@gmail.com'>rajmodi262@gmail.com</a>\nlinkedin  <a href='https://linkedin.com/in/rajmodi2004' target='_blank'>linkedin.com/in/rajmodi2004</a>\ngithub    <a href='https://github.com/rajmodi262' target='_blank'>github.com/rajmodi262</a>",
  resume: () => { open("Raj_Modi_Resume.pdf", "_blank"); return "<span class='t-ok'>Opening résumé…</span>"; },
  github: () => { open("https://github.com/rajmodi262", "_blank"); return "<span class='t-ok'>Opening GitHub…</span>"; },
  linkedin: () => { open("https://linkedin.com/in/rajmodi2004", "_blank"); return "<span class='t-ok'>Opening LinkedIn…</span>"; },
  hire: () => "<span class='t-ok'>[████████████████████] 100%</span>\nCandidate fits. Available January 2027.\nNext step: <a href='mailto:rajmodi262@gmail.com?subject=Internship'>send me an email</a>",
  sudo: a => a.join(" ") === "hire raj" ? cmds.hire() : "<span class='t-warn'>Nice try. Did you mean sudo hire raj?</span>",
  cgpa: () => "CGPA 8.22 out of 10. B.Tech CSE (AI and Data Science), MIT-WPU Pune, graduating June 2027.",
  internship: () => "Available January to June 2027, in data science, AI or full-stack roles. Based in Pune.",
  hello: () => "Hello! Nice to meet you. Type <b>help</b> to see what I can answer.",
  play: () => { $("#game").scrollIntoView({ behavior: calm ? "auto" : "smooth" }); return "<span class='t-ok'>Opening the game. One fact is wrong. Find it.</span>"; },
  date: () => new Date().toString(),
  clear: () => { out.innerHTML = ""; return null; },
};
Object.assign(cmds, { hi: cmds.hello, gpa: cmds.cgpa, marks: cmds.cgpa, intern: cmds.internship, game: cmds.play });
const esc = s => s.replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);
const hist = []; let hi = 0;
function run(raw) {
  const line = raw.trim();
  if (!line) return;
  hist.push(line); hi = hist.length;
  const p = document.createElement("p"); p.className = "t-cmd"; p.textContent = line; out.append(p);
  const [name, ...args] = line.toLowerCase().split(/\s+/);
  let res;
  const key = (args[0] || "").replace("verita-v2", "verita");
  if (name === "cat") res = Object.hasOwn(projects, key) ? projects[key] : `<span class='t-warn'>cat: ${esc(args[0] || "")}: no such project.</span> Try: ${Object.keys(projects).join(", ")}`;
  else res = Object.hasOwn(cmds, name) ? cmds[name](args) : `<span class='t-warn'>command not found: ${esc(name)}</span>. Type <b>help</b>.`;
  if (res !== null) { const r = document.createElement("p"); r.innerHTML = res; out.append(r); }
  out.scrollTop = out.scrollHeight;
}
$("#termForm").addEventListener("submit", e => { e.preventDefault(); run(input.value); input.value = ""; });
input.addEventListener("keydown", e => {
  if (e.key === "ArrowUp" && hi > 0) { input.value = hist[--hi]; e.preventDefault(); }
  if (e.key === "ArrowDown") { hi = Math.min(hist.length, hi + 1); input.value = hist[hi] || ""; }
});
$(".term").addEventListener("click", () => input.focus({ preventScroll: true }));
$("#termChips").innerHTML = ["help", "projects", "cgpa", "internship", "play", "sudo hire raj"].map(c => `<button type="button">${c}</button>`).join("");
$$("#termChips button").forEach(b => b.addEventListener("click", () => run(b.textContent)));

/* ---------- smooth scrolling; skipped for reduced motion or if the CDN script didn't load ---------- */
if (!calm && window.Lenis) {
  document.documentElement.style.scrollBehavior = "auto";
  const lenis = new Lenis({ lerp: 0.09, anchors: true });
  (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
}

/* ---------- About: words light up one by one as the section scrolls past ---------- */
{
  const st = $(".st-text");
  [st, ...$$("em", st)].forEach(node => [...node.childNodes].forEach(n => {
    if (n.nodeType !== 3) return;
    const frag = document.createElement("span");
    frag.innerHTML = n.textContent.replace(/\S+/g, w => `<span class="w">${w}</span>`);
    n.replaceWith(...frag.childNodes);
  }));
  const words = $$(".w", st);
  const light = () => {
    const r = st.getBoundingClientRect();
    const p = calm ? 1 : clamp((innerHeight * .8 - r.top) / (r.height + innerHeight * .25), 0, 1);
    const n = Math.round(p * words.length);
    words.forEach((w, i) => w.classList.toggle("on", i < n));
  };
  addEventListener("scroll", light, { passive: true }); light();
}

/* ---------- certificate window (Esc closes it natively) ---------- */
{
  const box = $("#proof");
  $$(".cert-open").forEach(b => b.addEventListener("click", () => box.showModal()));
  $("#proofClose").addEventListener("click", () => box.close());
  box.addEventListener("click", e => { if (e.target === box && (e.offsetX < 0 || e.offsetY < 0 || e.offsetX > box.offsetWidth || e.offsetY > box.offsetHeight)) box.close(); });
}


/* ---------- phone menu ---------- */
{
  const nav = $(".nav"), btn = $("#menuBtn");
  const show = open => { nav.classList.toggle("open", open); btn.setAttribute("aria-expanded", open); };
  btn.addEventListener("click", () => show(!nav.classList.contains("open")));
  document.addEventListener("click", e => { if (!btn.contains(e.target)) show(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { show(false); btn.focus(); } });
}

/* ---------- pause all motion; the choice is remembered ---------- */
{
  const btn = $("#still");
  const set = on => {
    still = on; document.documentElement.classList.toggle("still", on); btn.setAttribute("aria-pressed", on);
    $("i", btn).textContent = on ? "▶" : "❚❚"; $("span", btn).textContent = on ? "Play motion" : "Pause motion";
  };
  if (calm) btn.remove(); // nothing is moving for these visitors
  else {
    try { set(localStorage.still === "1"); } catch { /* storage blocked: start with motion on */ }
    btn.addEventListener("click", () => { set(!still); try { localStorage.still = still ? "1" : "0"; } catch { /* not remembered */ } });
  }
}

/* ---------- game: one of the four facts does not match the text ---------- */
{
  const rounds = [ // [text, facts, index of the wrong fact, why]
    ["A company will build a 40 MW data centre in Johor. Work starts in March 2027 and the budget is 300 million dollars.", ["Size: 40 MW", "Place: Johor", "Start: May 2027", "Budget: $300 million"], 2, "The text says March, not May."],
    ["The spec asks for 30 MPa concrete on level 2. The drawing of the same floor says 25 MPa.", ["Level: 2", "Spec and drawing agree", "Spec: 30 MPa", "Drawing: 25 MPa"], 1, "30 and 25 do not agree. Keystone looks for exactly this."],
    ["On Monday, account A sent ₹9,000 to B. The same day, B sent ₹8,900 to C.", ["A sent ₹9,000", "B sent ₹8,900", "Both on Monday", "C sent money back to A"], 3, "C only received money. The text never says it sent any."],
  ];
  const facts = $("#gFacts"), msg = $("#gMsg"), score = $("#gScore"), text = $("#gText");
  let r = 0, right = 0;
  const nextBtn = (label, go) => {
    const b = Object.assign(document.createElement("button"), { type: "button", className: "game-next", textContent: label });
    b.addEventListener("click", go); msg.append(b); b.focus({ preventScroll: true });
  };
  const draw = () => {
    const [story, list, bad, why] = rounds[r];
    score.textContent = `Round ${r + 1} of ${rounds.length}`; text.textContent = story; msg.textContent = ""; facts.replaceChildren();
    list.forEach((f, i) => {
      const b = Object.assign(document.createElement("button"), { type: "button", textContent: f });
      b.addEventListener("click", () => {
        if (i === bad) right++;
        $$("button", facts).forEach((x, k) => { x.disabled = true; x.classList.toggle("bad", k === bad); });
        msg.textContent = (i === bad ? "Caught it. " : "That one is true. ") + why + " ";
        nextBtn(r < rounds.length - 1 ? "Next round" : "See your score", () => { ++r < rounds.length ? draw() : finish(); });
      });
      facts.append(b);
    });
  };
  const finish = () => {
    facts.replaceChildren(); msg.textContent = ""; score.textContent = `You caught ${right} of ${rounds.length}`;
    text.textContent = right === rounds.length ? "Perfect score. You read as carefully as my checks do." : "Planted errors are easy to miss. That is why I let code check every fact.";
    nextBtn("Play again", () => { r = right = 0; draw(); });
  };
  draw();
}
