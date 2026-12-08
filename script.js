(() => {
  const C = window.CONFIG || CONFIG;
  const $ = (id) => document.getElementById(id);

  /* ---------- Placeholder for photos that aren't added yet ---------- */
  const palettes = [["#ff7a9c", "#b3123f"], ["#f3c77a", "#d9739a"], ["#c56bd6", "#ff9fb7"], ["#ff9e7a", "#a8164a"]];
  function placeholder(label, i) {
    const [a, b] = palettes[i % palettes.length];
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 400'>
      <defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='${a}'/><stop offset='1' stop-color='${b}'/></linearGradient></defs>
      <rect width='400' height='400' fill='url(#g)'/>
      <text x='200' y='215' font-size='120' text-anchor='middle' fill='rgba(255,255,255,.85)'>❤</text>
      <text x='200' y='300' font-size='20' text-anchor='middle' fill='rgba(255,255,255,.9)' font-family='Georgia'>${label}</text></svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }
  function img(src, alt, i) {
    const el = document.createElement("img");
    el.alt = alt || "";
    el.loading = "lazy";
    el.src = src || placeholder("add a photo", i);
    el.onerror = () => { el.onerror = null; el.src = placeholder("add " + (src || "photo").split("/").pop(), i); };
    return el;
  }

  /* ---------- Falling petals / hearts ---------- */
  const pc = $("petals"), px = pc.getContext("2d");
  let petals = [];
  function sizeCanvas(c) { c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio; c.getContext("2d").setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }
  function newPetal(top) {
    return {
      x: Math.random() * innerWidth, y: top ? -20 : Math.random() * innerHeight,
      s: 8 + Math.random() * 12, vy: 0.4 + Math.random() * 1, vx: -0.3 + Math.random() * 0.6,
      r: Math.random() * Math.PI, vr: -0.02 + Math.random() * 0.04, sway: Math.random() * 100,
      heart: Math.random() < 0.3, a: 0.35 + Math.random() * 0.5,
      col: ["#ff7a9c", "#ffb3c6", "#f3c77a", "#ff4d79"][Math.floor(Math.random() * 4)],
    };
  }
  function drawPetal(p) {
    px.save(); px.translate(p.x, p.y); px.rotate(p.r); px.globalAlpha = p.a; px.fillStyle = p.col;
    if (p.heart) { px.font = `${p.s * 1.6}px serif`; px.fillText("❤", -p.s / 2, p.s / 2); }
    else { px.beginPath(); px.ellipse(0, 0, p.s, p.s / 2, 0, 0, Math.PI * 2); px.fill(); }
    px.restore();
  }
  function animatePetals() {
    px.clearRect(0, 0, innerWidth, innerHeight);
    petals.forEach((p, i) => {
      p.sway += 0.02; p.x += p.vx + Math.sin(p.sway) * 0.5; p.y += p.vy; p.r += p.vr;
      if (p.y > innerHeight + 30) petals[i] = newPetal(true);
      drawPetal(p);
    });
    requestAnimationFrame(animatePetals);
  }
  sizeCanvas(pc);
  petals = Array.from({ length: innerWidth < 700 ? 22 : 40 }, () => newPetal(false));
  animatePetals();

  /* ---------- Envelope intro ---------- */
  $("envelopeText").textContent = C.envelopeText;
  const music = $("bgMusic"), musicBtn = $("musicBtn");
  if (C.music) {
    music.src = C.music;
    music.addEventListener("error", () => musicBtn.classList.add("hidden"));
  }
  $("envelope").addEventListener("click", () => {
    $("envelope").classList.add("open");
    if (C.music) {
      music.play().then(() => { musicBtn.classList.remove("hidden"); musicBtn.classList.add("playing"); }).catch(() => {});
    }
    setTimeout(() => {
      $("intro").classList.add("gone");
      $("site").classList.remove("hidden");
      burst(innerWidth / 2, innerHeight / 2, 120);
      startTyping();
      observe();
    }, 1700);
  });
  musicBtn.addEventListener("click", () => {
    if (music.paused) { music.play(); musicBtn.classList.add("playing"); }
    else { music.pause(); musicBtn.classList.remove("playing"); }
  });

  /* ---------- Hero ---------- */
  const start = new Date(C.weddingDate);
  // Anniversary number for this calendar year (works before or on the day)
  const annivNo = Math.max(1, new Date().getFullYear() - start.getFullYear());
  const ord = (n) => { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
  $("ordinal").textContent = `Our ${ord(annivNo)} Anniversary`;
  $("heroTitle").textContent = `Happy Anniversary, ${C.herName}`;
  $("footerName").textContent = C.yourName;

  function tick() {
    const now = new Date();
    let y = now.getFullYear() - start.getFullYear();
    let anniv = new Date(start); anniv.setFullYear(start.getFullYear() + y);
    if (anniv > now) { y--; anniv = new Date(start); anniv.setFullYear(start.getFullYear() + y); }
    let diff = Math.max(0, now - anniv) / 1000;
    const d = Math.floor(diff / 86400); diff -= d * 86400;
    const h = Math.floor(diff / 3600); diff -= h * 3600;
    const m = Math.floor(diff / 60); const s = Math.floor(diff - m * 60);
    $("cYears").textContent = Math.max(0, y); $("cDays").textContent = d;
    $("cHours").textContent = h; $("cMins").textContent = m; $("cSecs").textContent = s;
  }
  tick(); setInterval(tick, 1000);

  function startTyping() {
    let li = 0, ci = 0, del = false;
    const el = $("typed");
    (function step() {
      const line = C.heroLines[li];
      el.textContent = line.slice(0, ci);
      if (!del && ci < line.length) { ci++; setTimeout(step, 65); }
      else if (!del) { del = true; setTimeout(step, 2200); }
      else if (ci > 0) { ci--; setTimeout(step, 28); }
      else { del = false; li = (li + 1) % C.heroLines.length; setTimeout(step, 400); }
    })();
  }

  /* ---------- Timeline ---------- */
  C.timeline.forEach((t, i) => {
    const item = document.createElement("div");
    item.className = "t-item reveal";
    const ph = document.createElement("div"); ph.className = "t-photo"; ph.appendChild(img(t.photo, t.title, i));
    const tx = document.createElement("div"); tx.className = "t-text";
    tx.innerHTML = `<p class="t-date"></p><h3 class="t-title"></h3><p class="t-desc"></p>`;
    tx.querySelector(".t-date").textContent = t.date;
    tx.querySelector(".t-title").textContent = t.title;
    tx.querySelector(".t-desc").textContent = t.text;
    item.append(ph, tx);
    $("timeline").appendChild(item);
  });

  /* ---------- Gallery + lightbox ---------- */
  let lbIndex = 0;
  C.gallery.forEach((g, i) => {
    const p = document.createElement("div");
    p.className = "polaroid reveal";
    p.style.transform = `rotate(${(Math.random() * 8 - 4).toFixed(1)}deg)`;
    p.style.transitionDelay = `${(i % 4) * 0.1}s`;
    const im = img(g.src, g.caption, i);
    const cap = document.createElement("p"); cap.textContent = g.caption;
    p.append(im, cap);
    p.addEventListener("click", () => openLB(i));
    $("gallery").appendChild(p);
  });
  const lb = $("lightbox");
  function openLB(i) {
    lbIndex = (i + C.gallery.length) % C.gallery.length;
    const src = $("gallery").children[lbIndex].querySelector("img").src;
    $("lbImg").src = src; $("lbCap").textContent = C.gallery[lbIndex].caption;
    lb.classList.add("show");
  }
  lb.querySelector(".lb-close").onclick = () => lb.classList.remove("show");
  lb.querySelector(".lb-prev").onclick = (e) => { e.stopPropagation(); openLB(lbIndex - 1); };
  lb.querySelector(".lb-next").onclick = (e) => { e.stopPropagation(); openLB(lbIndex + 1); };
  lb.addEventListener("click", (e) => { if (e.target === lb) lb.classList.remove("show"); });
  addEventListener("keydown", (e) => {
    if (!lb.classList.contains("show")) return;
    if (e.key === "Escape") lb.classList.remove("show");
    if (e.key === "ArrowLeft") openLB(lbIndex - 1);
    if (e.key === "ArrowRight") openLB(lbIndex + 1);
  });

  /* ---------- Quotes carousel ---------- */
  let qi = 0, qTimer;
  C.quotes.forEach((_, i) => {
    const b = document.createElement("button");
    b.setAttribute("aria-label", "Quote " + (i + 1));
    b.onclick = () => showQuote(i);
    $("quoteDots").appendChild(b);
  });
  function showQuote(i) {
    qi = i;
    const t = $("quoteText"), a = $("quoteAuthor");
    t.classList.add("fade"); a.classList.add("fade");
    setTimeout(() => {
      t.textContent = C.quotes[i].text; a.textContent = C.quotes[i].author;
      t.classList.remove("fade"); a.classList.remove("fade");
    }, 500);
    [...$("quoteDots").children].forEach((d, j) => d.classList.toggle("active", j === i));
    clearTimeout(qTimer); qTimer = setTimeout(() => showQuote((qi + 1) % C.quotes.length), 6000);
  }
  showQuote(0);

  /* ---------- Reasons flip cards ---------- */
  C.reasons.forEach((r, i) => {
    const c = document.createElement("div");
    c.className = "card reveal";
    c.style.transitionDelay = `${(i % 4) * 0.1}s`;
    c.innerHTML = `<div class="card-inner"><div class="card-face card-front"><span></span><small>#${i + 1}</small></div><div class="card-face card-back"></div></div>`;
    c.querySelector(".card-front span").textContent = r.front;
    c.querySelector(".card-back").textContent = r.back;
    c.addEventListener("click", (e) => {
      c.classList.toggle("flipped");
      if (c.classList.contains("flipped")) burst(e.clientX, e.clientY, 18);
    });
    $("reasons").appendChild(c);
  });

  /* ---------- Letter typewriter ---------- */
  let letterStarted = false;
  function typeLetter() {
    if (letterStarted) return; letterStarted = true;
    const el = $("letter"); let i = 0;
    (function step() {
      el.textContent = C.letter.slice(0, i++);
      if (i <= C.letter.length) setTimeout(step, C.letter[i - 2] === "\n" ? 250 : 32);
    })();
  }

  /* ---------- Scroll reveal ---------- */
  function observe() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add("in");
        if (en.target.id === "letterBox") typeLetter();
        io.unobserve(en.target);
      });
    }, { threshold: 0.18 });
    document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
  }

  /* ---------- Final question ---------- */
  $("finalQ").textContent = C.finalQuestion;
  $("yesBtn").textContent = C.finalYes;
  $("noBtn").textContent = C.finalNo;
  const noBtn = $("noBtn");
  const dodge = () => {
    noBtn.style.left = `${Math.random() * 240 - 120}px`;
    noBtn.style.top = `${Math.random() * 140 - 70}px`;
  };
  noBtn.addEventListener("mouseenter", dodge);
  noBtn.addEventListener("touchstart", (e) => { e.preventDefault(); dodge(); }, { passive: false });
  noBtn.addEventListener("click", dodge);
  $("yesBtn").addEventListener("click", () => {
    $("finalMsg").textContent = C.finalMessage;
    noBtn.style.display = "none";
    for (let k = 0; k < 6; k++) setTimeout(() => burst(Math.random() * innerWidth, Math.random() * innerHeight * 0.6, 90), k * 250);
  });

  /* ---------- Confetti / heart burst ---------- */
  const cc = $("confetti"), cx = cc.getContext("2d");
  let bits = [], running = false;
  sizeCanvas(cc);
  addEventListener("resize", () => { sizeCanvas(pc); sizeCanvas(cc); });
  function burst(x, y, n) {
    for (let k = 0; k < n; k++) {
      const ang = Math.random() * Math.PI * 2, sp = 2 + Math.random() * 7;
      bits.push({
        x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 3, life: 90 + Math.random() * 50,
        s: 6 + Math.random() * 10, heart: Math.random() < 0.45, r: Math.random() * 6,
        col: ["#ff7a9c", "#f3c77a", "#ffd6e0", "#ff4d79", "#c56bd6"][Math.floor(Math.random() * 5)],
      });
    }
    if (!running) { running = true; requestAnimationFrame(animBits); }
  }
  function animBits() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    bits = bits.filter((b) => b.life-- > 0);
    bits.forEach((b) => {
      b.vy += 0.15; b.vx *= 0.99; b.x += b.vx; b.y += b.vy; b.r += 0.1;
      cx.save(); cx.globalAlpha = Math.min(1, b.life / 40); cx.fillStyle = b.col; cx.translate(b.x, b.y); cx.rotate(b.r);
      if (b.heart) { cx.font = `${b.s * 1.5}px serif`; cx.fillText("❤", 0, 0); } else cx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
      cx.restore();
    });
    if (bits.length) requestAnimationFrame(animBits); else { running = false; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }
})();
