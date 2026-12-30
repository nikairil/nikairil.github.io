(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;


  /* ---------- CV download (uses the platform save when it is available) ---------- */
  (function () {
    var dl = null;
    try { if (window.claude && window.claude.use) window.claude.use("downloads").then(function (d) { dl = d; }, function () {}); } catch (e) {}
    document.addEventListener("click", function (e) {
      var a = e.target.closest && e.target.closest('a[href$="Nik_Airil_Nuruddin_CV.pdf"]');
      if (!a || !dl) return;
      e.preventDefault();
      fetch(a.getAttribute("href")).then(function (r) { if (!r.ok) throw new Error("x"); return r.blob(); })
        .then(function (b) { return dl.save({ filename: "Nik_Airil_Nuruddin_CV.pdf", data: b }); })
        .catch(function (err) { if (!err || err.code !== "declined") window.open(a.href, "_blank", "noopener"); });
    });
  })();

  /* ---------- storage helpers (light per-viewer conveniences only) ---------- */
  function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* ---------- router ---------- */
  var routes = ["home", "about", "education", "internship", "work", "travelease", "workshop", "fcss", "gallery", "qualities", "contact"];
  var keyMap = { "1": "home", "2": "about", "3": "education", "4": "work", "5": "qualities", "6": "contact" };
  var baseTitle = "Nik Airil Portfolio";
  function current() {
    var h = (location.hash || "").replace("#", "");
    return routes.indexOf(h) > -1 ? h : "home";
  }
  function show(first) {
    var r = current();
    $$(".page").forEach(function (p) { p.classList.toggle("is-active", p.id === "page-" + r); });
    $$(".nav a").forEach(function (a) {
      var also = (a.getAttribute("data-also") || "").split(" ");
      var on = a.getAttribute("data-route") === r || also.indexOf(r) > -1;
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    var pg = $("#page-" + r);
    document.title = r === "home" ? baseTitle : pg.getAttribute("data-title") + " | " + baseTitle;
    $("#nav").classList.remove("open");
    $("#menu-btn").setAttribute("aria-expanded", "false");
    window.scrollTo(0, 0);
    if (!first) { var h1 = $("h1", pg); if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); } }
    progress();
  }
  window.addEventListener("hashchange", function () { show(false); });

  document.addEventListener("keydown", function (e) {
    var t = e.target.tagName;
    if (/INPUT|TEXTAREA|SELECT/.test(t) || e.ctrlKey || e.metaKey || e.altKey) return;
    if ($("#lightbox").classList.contains("open")) return;
    if (keyMap[e.key]) location.hash = "#" + keyMap[e.key];
  });

  /* ---------- menu, progress, back to top ---------- */
  $("#menu-btn").addEventListener("click", function () {
    var open = $("#nav").classList.toggle("open");
    this.setAttribute("aria-expanded", open ? "true" : "false");
  });
  function progress() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? (window.scrollY / h) * 100 : 0;
    $("#progress").style.width = p + "%";
    $("#totop").classList.toggle("show", window.scrollY > 600);
  }
  window.addEventListener("scroll", progress, { passive: true });
  $("#totop").addEventListener("click", function () { window.scrollTo({ top: 0 }); });

  /* ---------- theme + text size ---------- */
  var themeBtn = $("#theme-btn");
  function isDark() {
    var t = root.getAttribute("data-theme");
    if (t) return t === "dark";
    return true;
  }
  function paintTheme() {
    var d = isDark();
    themeBtn.textContent = d ? "Light" : "Dark";
    themeBtn.setAttribute("aria-pressed", d ? "true" : "false");
    themeBtn.setAttribute("aria-label", d ? "Switch to light theme" : "Switch to dark theme");
    contrast();
  }
  var savedTheme = load("pf-theme");
  if (savedTheme) root.setAttribute("data-theme", savedTheme);
  themeBtn.addEventListener("click", function () {
    var n = isDark() ? "light" : "dark";
    root.setAttribute("data-theme", n); save("pf-theme", n); paintTheme();
  });
  var size = parseInt(load("pf-size") || "1", 10);
  function paintSize() { if (size === 1) root.removeAttribute("data-text"); else root.setAttribute("data-text", String(size)); }
  paintSize();
  $("#size-up").addEventListener("click", function () { size = Math.min(3, size + 1); save("pf-size", size); paintSize(); });
  $("#size-down").addEventListener("click", function () { size = Math.max(1, size - 1); save("pf-size", size); paintSize(); });

  /* ---------- work filters ---------- */
  $$("#filters .chip").forEach(function (b) {
    b.addEventListener("click", function () {
      var f = b.getAttribute("data-filter");
      $$("#filters .chip").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      $$("#work-grid > *").forEach(function (c) {
        var cat = c.getAttribute("data-cat");
        c.hidden = !(f === "all" || cat === f || (f === "all" && cat === "more"));
      });
    });
  });

  /* ---------- strip + lightbox ---------- */
  var strip = $("#strip");
  $("#strip-prev").addEventListener("click", function () { strip.scrollBy({ left: -460, behavior: "smooth" }); });
  $("#strip-next").addEventListener("click", function () { strip.scrollBy({ left: 460, behavior: "smooth" }); });
  var zoomables = $$("img[data-zoom]"), group = zoomables;
  var lb = $("#lightbox"), lbImg = $("#lb-img"), lbCap = $("#lb-cap"), idx = 0, lastFocus = null;
  function openLb(i) {
    idx = (i + group.length) % group.length;
    var im = group[idx];
    lbImg.src = im.getAttribute("src"); lbImg.alt = im.alt; lbCap.textContent = im.alt + "  (" + (idx + 1) + " of " + group.length + ")";
    if (!lb.classList.contains("open")) { lastFocus = document.activeElement; lb.classList.add("open"); }
    $("#lb-close").focus();
  }
  function closeLb() { lb.classList.remove("open"); if (lastFocus) lastFocus.focus(); }
  zoomables.forEach(function (im, i) {
    im.tabIndex = 0; im.setAttribute("role", "button");
    function go() { var g = im.getAttribute("data-group"); group = zoomables.filter(function (z) { return z.getAttribute("data-group") === g; }); openLb(group.indexOf(im)); }
    im.addEventListener("click", go);
    im.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
  $("#lb-close").addEventListener("click", closeLb);
  $("#lb-prev").addEventListener("click", function () { openLb(idx - 1); });
  $("#lb-next").addEventListener("click", function () { openLb(idx + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") openLb(idx - 1);
    if (e.key === "ArrowRight") openLb(idx + 1);
  });

  /* ---------- live contrast ratios ---------- */
  function parse(c) {
    c = c.trim();
    var m = c.match(/^#([0-9a-f]{3,6})$/i);
    if (m) { var h = m[1]; if (h.length === 3) h = h.split("").map(function (x) { return x + x; }).join(""); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
    m = c.match(/rgba?\(([^)]+)\)/); if (m) return m[1].split(",").slice(0, 3).map(Number);
    return [0, 0, 0];
  }
  function lum(rgb) { var a = rgb.map(function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; }
  function contrast() {
    var cs = getComputedStyle(root);
    $$("#contrast-list .contrast").forEach(function (row) {
      var fg = parse(cs.getPropertyValue(row.getAttribute("data-fg"))), bg = parse(cs.getPropertyValue(row.getAttribute("data-bg")));
      var l1 = lum(fg), l2 = lum(bg), r = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      var s = $(".sample", row); s.style.color = "rgb(" + fg.join(",") + ")"; s.style.background = "rgb(" + bg.join(",") + ")";
      $(".ratio", row).innerHTML = r.toFixed(1) + ":1<em>" + (r >= 7 ? "AAA" : r >= 4.5 ? "AA pass" : "Fail") + "</em>";
    });
  }

  /* ---------- contact form ---------- */
  var form = $("#contact-form");
  function setErr(id, msg) { $("#e-" + id).textContent = msg; $("#c-" + id).setAttribute("aria-invalid", msg ? "true" : "false"); return !msg; }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var n = $("#c-name").value.trim(), m = $("#c-email").value.trim(), t = $("#c-message").value.trim();
    var ok = setErr("name", n ? "" : "Please enter your name.");
    ok = setErr("email", /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m) ? "" : "Please enter an email like name@example.com.") && ok;
    ok = setErr("message", t.length >= 10 ? "" : "Please write at least 10 characters.") && ok;
    if (!ok) { var f = $("[aria-invalid=true]", form); if (f) f.focus(); return; }
    var body = "From: " + n + " (" + m + ")\n\n" + t;
    $("#preview-text").textContent = body;
    $("#mail-link").href = "mailto:" + $("#my-email").textContent + "?subject=" + encodeURIComponent("Portfolio enquiry from " + n) + "&body=" + encodeURIComponent(t);
    $("#preview").hidden = false;
    $("#copy-note").textContent = "";
  });
  $("#copy-msg").addEventListener("click", function () {
    var txt = $("#preview-text").textContent, note = $("#copy-note");
    function done(ok) { note.textContent = ok ? "Copied. Paste it into your email app." : "Copy was blocked. Select the text above and copy it by hand."; }
    try { navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); }); } catch (err) { done(false); }
  });

  /* ---------- start ---------- */
  paintTheme();
  show(true);
})();

/* work tabs */
(function () {
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".tabs .tab"));
  if (!tabs.length) return;
  function pick(t) {
    tabs.forEach(function (b) {
      var on = b === t;
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
      document.getElementById(b.getAttribute("aria-controls")).hidden = !on;
    });
  }
  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () { pick(b); });
    b.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        var n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        pick(n); n.focus(); e.stopPropagation();
      }
    });
  });
})();
