(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  // 1. Name: animated letters
  [{ id: "nr1", delay: 0.45, step: 0.07 }, { id: "nr2", delay: 1.05, step: 0.06 }].forEach(function (p) {
    var el = document.getElementById(p.id);
    if (!el || reduce) return;
    var txt = el.textContent.trim();
    el.textContent = "";
    for (var i = 0; i < txt.length; i++) {
      var s = document.createElement("span");
      s.className = "nl";
      s.textContent = txt[i];
      s.style.animationDelay = (p.delay + i * p.step).toFixed(3) + "s";
      el.appendChild(s);
    }
  });

  // 2. Custom cursor (mouse devices only)
  var cd = document.getElementById("cd"), cr = document.getElementById("cr"), cl = document.getElementById("clabel");
  if (finePointer && cd && cr && cl) {
    var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my, started = false;
    document.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      if (!started) { started = true; rx = mx; ry = my; cd.style.opacity = "1"; cr.style.opacity = ".75"; }
      cd.style.left = mx + "px"; cd.style.top = my + "px";
      cl.style.left = (mx + 26) + "px"; cl.style.top = (my - 8) + "px";
    });
    document.addEventListener("mouseleave", function () { cd.style.opacity = "0"; cr.style.opacity = "0"; started = false; });
    (function loop() {
      rx += (mx - rx) * 0.14; ry += (my - ry) * 0.14;
      cr.style.left = Math.round(rx) + "px"; cr.style.top = Math.round(ry) + "px";
      requestAnimationFrame(loop);
    })();
    document.querySelectorAll('.btn, .bsend, a[href^="mailto"], a[href="#contact"], .proj').forEach(function (el) {
      el.addEventListener("mouseenter", function () { document.body.classList.remove("cl"); document.body.classList.add("ch"); });
      el.addEventListener("mouseleave", function () { document.body.classList.remove("ch"); });
    });
    document.querySelectorAll("a:not(.btn):not(.proj), button:not(.bsend)").forEach(function (el) {
      el.addEventListener("mouseenter", function () { if (!document.body.classList.contains("ch")) document.body.classList.add("cl"); });
      el.addEventListener("mouseleave", function () { document.body.classList.remove("cl"); });
    });
  }

  // 3. Scroll progress + back to top
  var pbar = document.getElementById("pbar"), btop = document.getElementById("btop");
  function onScroll() {
    var max = document.documentElement.scrollHeight - innerHeight;
    if (pbar) pbar.style.width = (max > 0 ? scrollY / max * 100 : 0) + "%";
    if (btop) btop.classList.toggle("on", scrollY > 500);
  }
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  if (btop) btop.addEventListener("click", function () { scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); });

  // Helper: run once when an element enters view
  function onView(el, fn, threshold) {
    if (!el) return;
    if (!("IntersectionObserver" in window)) { fn(el); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); } });
    }, { threshold: threshold || 0.1 });
    io.observe(el);
  }

  // 4. Reveal on scroll
  document.querySelectorAll(".rv, .rvl, .rvs").forEach(function (el) { onView(el, function (t) { t.classList.add("on"); }); });

  // 5. Skill bars
  onView(document.getElementById("skgrid"), function (g) {
    g.querySelectorAll(".sk").forEach(function (sk, i) {
      setTimeout(function () {
        sk.classList.add("lit");
        var f = sk.querySelector(".skfi");
        if (f) f.style.width = sk.getAttribute("data-p") + "%";
      }, i * 55);
    });
  }, 0.15);

  // 6. Bars: GPA + case study growth
  function fillBars(sel) {
    return function (box) {
      box.querySelectorAll(sel).forEach(function (b, i) {
        setTimeout(function () { b.style.width = b.getAttribute("data-w") + "%"; }, i * 180);
      });
    };
  }
  onView(document.getElementById("gpa"), fillBars(".gpafi"), 0.3);
  onView(document.getElementById("gbars"), fillBars(".gbf"), 0.4);

  // 7. Counters
  onView(document.querySelector(".hstats"), function (box) {
    box.querySelectorAll("[data-count]").forEach(function (el) {
      var end = parseInt(el.getAttribute("data-count"), 10), suf = el.getAttribute("data-suffix") || "";
      if (reduce) { el.textContent = end.toLocaleString() + suf; return; }
      var t0 = performance.now();
      (function tick(now) {
        var p = Math.min((now - t0) / 1600, 1);
        el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * end).toLocaleString() + suf;
        if (p < 1) requestAnimationFrame(tick);
      })(t0);
    });
  }, 0.5);

  // 8. Writing filter
  var fbs = document.querySelectorAll(".fb");
  fbs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      fbs.forEach(function (b) { b.classList.remove("on"); });
      btn.classList.add("on");
      var f = btn.getAttribute("data-f");
      document.querySelectorAll(".mc, .wfeat").forEach(function (c) {
        var show = f === "all" || c.getAttribute("data-cat") === f;
        c.style.display = show ? "" : "none";
      });
    });
  });

  // Hide any article image that fails to load (keeps the cream placeholder)
  document.querySelectorAll(".wfimg img, .mcimg img").forEach(function (img) {
    img.addEventListener("error", function () { img.style.display = "none"; });
  });

  // 9. Title/meta character counts
  document.querySelectorAll(".marks [data-limit]").forEach(function (el) {
    var len = el.textContent.trim().length, limit = parseInt(el.getAttribute("data-limit"), 10);
    var min = limit === 60 ? 30 : 120, ok = len >= min && len <= limit;
    var tag = document.createElement("span");
    tag.className = "count" + (ok ? " ok" : "");
    tag.textContent = len + " characters · " + (ok ? "within range" : len < min ? "too short" : "too long");
    el.insertAdjacentElement("afterend", tag);
  });

  // 10. Active nav link
  var links = document.querySelectorAll(".nlinks a");
  if ("IntersectionObserver" in window && links.length) {
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("section[id]").forEach(function (s) { so.observe(s); });
  }

  // 11. Contact form via Formspree
  var cf = document.getElementById("cform"), ok = document.getElementById("formok");
  if (cf) cf.addEventListener("submit", function (e) {
    e.preventDefault();
    var b = cf.querySelector(".bsend"), label = b.innerHTML;
    b.disabled = true; b.textContent = "Sending…"; ok.textContent = "";
    fetch("https://formspree.io/f/mqeyjpzd", { method: "POST", body: new FormData(cf), headers: { Accept: "application/json" } })
      .then(function (r) {
        if (!r.ok) throw new Error("send failed");
        cf.reset(); ok.textContent = "✓ Message sent! I'll be in touch soon.";
      })
      .catch(function () { ok.textContent = "Couldn't send right now. Please email bhnutsab@gmail.com."; })
      .then(function () { b.disabled = false; b.innerHTML = label; });
  });

  // 12. Dark mode (remembered)
  var tb = document.getElementById("tbtn");
  function setDark(on) { document.body.classList.toggle("dark", on); if (tb) tb.textContent = on ? "☀️" : "🌙"; }
  try { if (localStorage.getItem("ub-theme") === "dark") setDark(true); } catch (e) {}
  if (tb) tb.addEventListener("click", function () {
    var on = !document.body.classList.contains("dark");
    setDark(on);
    try { localStorage.setItem("ub-theme", on ? "dark" : "light"); } catch (e) {}
  });

  // Mobile menu
  var nav = document.querySelector("nav"), mt = document.querySelector(".mtoggle");
  function closeMenu() { nav.classList.remove("open"); document.body.classList.remove("lock"); mt.setAttribute("aria-expanded", "false"); mt.setAttribute("aria-label", "Open menu"); }
  if (nav && mt) {
    mt.addEventListener("click", function () {
      var open = !nav.classList.contains("open");
      nav.classList.toggle("open", open);
      document.body.classList.toggle("lock", open);
      mt.setAttribute("aria-expanded", open);
      mt.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.querySelectorAll(".nlinks a").forEach(function (a) { a.addEventListener("click", closeMenu); });
    addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });
    addEventListener("resize", function () { if (innerWidth > 900) closeMenu(); });
  }

  // Footer year
  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
