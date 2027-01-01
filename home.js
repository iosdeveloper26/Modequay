(function () {
  var name = typeof PRODUCT_NAME === "string" ? PRODUCT_NAME : "Modequay";
  var version = typeof APP_VERSION === "string" ? APP_VERSION : "2.16 (17)";
  var pricing = typeof PRICING === "object" && PRICING ? PRICING : { amount: "US$9.00", legacyAmount: "US$19.99" };
  var storeUrl = typeof STORE_URL === "string" ? STORE_URL : "https://apps.apple.com/us/app/agent-butler-client/id6802941136";
  var termsUrl = typeof TERMS_URL === "string" ? TERMS_URL : "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";
  var contactEmail = typeof CONTACT_EMAIL === "string" ? CONTACT_EMAIL : "service26_app@hotmail.com";
  var dicts = typeof I18N === "object" && I18N ? I18N : null;
  var storageKey = "modequay-lang";
  var page = document.body.getAttribute("data-page") || "home";

  function fill(text) {
    return String(text)
      .replace(/\{name\}/g, name)
      .replace(/\{version\}/g, version)
      .replace(/\{amount\}/g, pricing.amount)
      .replace(/\{legacyAmount\}/g, pricing.legacyAmount);
  }

  function resolveLang() {
    try {
      var query = new URLSearchParams(location.search).get("lang");
      if (query === "zh" || query === "en") return query;
      var stored = localStorage.getItem(storageKey);
      if (stored === "zh" || stored === "en") return stored;
    } catch (e) {}
    return document.documentElement.dataset.lang === "zh" ? "zh" : "en";
  }

  function pageTitle(dict) {
    if (!dict) return name;
    if (page === "pricing") return fill(dict["doc.pricingTitle"] || name);
    if (page === "privacy") return fill(dict["doc.privacyTitle"] || name);
    if (page === "support") return fill(dict["doc.supportTitle"] || name);
    return fill(dict["doc.homeTitle"] || name);
  }

  function pageDescription(dict) {
    if (!dict) return "";
    if (page === "pricing") return fill(dict["meta.pricingDescription"] || "");
    if (page === "privacy") return fill(dict["meta.privacyDescription"] || "");
    if (page === "support") return fill(dict["meta.supportDescription"] || "");
    return fill(dict["meta.description"] || "");
  }

  function applyLang(lang, persist) {
    var dict = dicts && dicts[lang] ? dicts[lang] : null;
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.documentElement.dataset.lang = lang;
    if (dict) {
      document.querySelectorAll("[data-i18n]").forEach(function (el) {
        var key = el.getAttribute("data-i18n");
        if (dict[key]) el.textContent = fill(dict[key]);
      });
      document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
        var key = el.getAttribute("data-i18n-aria");
        if (dict[key]) el.setAttribute("aria-label", fill(dict[key]));
      });
      document.querySelectorAll("[data-i18n-alt]").forEach(function (el) {
        var key = el.getAttribute("data-i18n-alt");
        if (dict[key]) el.setAttribute("alt", fill(dict[key]));
      });
      document.querySelectorAll("[data-i18n-template]").forEach(function (el) {
        var key = el.getAttribute("data-i18n-template");
        if (dict[key]) el.textContent = fill(dict[key]);
      });
      var desc = document.querySelector('meta[name="description"]');
      var description = pageDescription(dict);
      if (desc && description) desc.setAttribute("content", description);
      document.title = pageTitle(dict);
      var ogTitle = document.querySelector('meta[property="og:title"]');
      var ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogTitle) ogTitle.setAttribute("content", document.title);
      if (ogDesc && description) ogDesc.setAttribute("content", description);
    } else {
      document.title = name;
    }
    document.querySelectorAll("[data-product-name]").forEach(function (el) {
      el.textContent = name;
    });
    document.querySelectorAll("[data-app-version]").forEach(function (el) {
      el.textContent = version;
    });
    document.querySelectorAll("[data-pricing-amount]").forEach(function (el) {
      el.textContent = pricing.amount;
    });
    document.querySelectorAll("[data-store-link]").forEach(function (el) {
      el.setAttribute("href", storeUrl);
    });
    document.querySelectorAll("[data-terms-link]").forEach(function (el) {
      el.setAttribute("href", termsUrl);
    });
    document.querySelectorAll("[data-contact-link]").forEach(function (el) {
      el.setAttribute("href", "mailto:" + contactEmail);
      el.textContent = contactEmail;
    });
    document.querySelectorAll(".lang-toggle [data-lang]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-lang") === lang ? "true" : "false");
    });
    document.querySelectorAll('a[href^="pricing.html"], a[href^="index.html"], a[href^="privacy.html"], a[href^="support.html"]').forEach(function (link) {
      var raw = link.getAttribute("href");
      var url = new URL(raw, location.href);
      url.searchParams.set("lang", lang);
      var file = url.pathname.split("/").pop();
      link.setAttribute("href", file + url.search + url.hash);
    });
    if (persist) {
      try { localStorage.setItem(storageKey, lang); } catch (e) {}
      try {
        var next = new URL(location.href);
        next.searchParams.set("lang", lang);
        history.replaceState(null, "", next.pathname + next.search + next.hash);
      } catch (e) {}
    }
    document.documentElement.classList.remove("i18n-pending");
    document.dispatchEvent(new CustomEvent("modequay:lang", { detail: { lang: lang } }));
  }

  var currentLang = resolveLang();
  var queryLang = null;
  try { queryLang = new URLSearchParams(location.search).get("lang"); } catch (e) {}
  applyLang(currentLang, queryLang === "zh" || queryLang === "en");
  if (queryLang === "zh" || queryLang === "en") {
    try { localStorage.setItem(storageKey, currentLang); } catch (e) {}
  }

  document.querySelectorAll(".lang-toggle [data-lang]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyLang(btn.getAttribute("data-lang"), true);
    });
  });

  var nav = document.querySelector(".nav");
  var toggle = document.querySelector(".nav-toggle");
  if (nav && toggle) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll(".nav-links a").forEach(function (link) {
      link.addEventListener("click", function () {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  (function setupPreview() {
    var root = document.getElementById("mode-preview");
    if (!root) return;
    var slides = [
      { src: "images/web/02-code-write.png", titleKey: "code.title", textKey: "code.p1", altKey: "code.shotAlt", captionKey: "code.shot", id: "code" },
      { src: "images/web/03-multi-agent.png", titleKey: "codingflow.title", textKey: "codingflow.p1", altKey: "codingflow.shotAlt", captionKey: "codingflow.shot", id: "codingflow" },
      { src: "images/web/04-open-team.png", titleKey: "openteam.title", textKey: "openteam.p1", altKey: "openteam.shotAlt", captionKey: "openteam.shot", id: "openteam" }
    ];
    var stage = root.querySelector(".preview-stage");
    var titleEl = document.getElementById("preview-title");
    var textEl = document.getElementById("preview-text");
    var captionEl = document.getElementById("preview-caption");
    var idEl = document.getElementById("preview-id");
    var dots = root.querySelectorAll(".preview-dots button");
    var tabs = root.querySelectorAll(".preview-tabs button");
    var index = 0;
    var timer = 0;
    var zooming = false;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function dict() {
      var lang = document.documentElement.dataset.lang === "zh" ? "zh" : "en";
      return dicts && dicts[lang] ? dicts[lang] : dicts.en;
    }

    function show(next) {
      index = (next + slides.length) % slides.length;
      var slide = slides[index];
      var copy = dict();
      if (titleEl) titleEl.textContent = fill(copy[slide.titleKey] || "");
      if (textEl) textEl.textContent = fill(copy[slide.textKey] || "");
      if (captionEl) captionEl.textContent = fill(copy[slide.captionKey] || "");
      if (idEl) idEl.textContent = slide.id;
      var current = stage.querySelector("img.is-on");
      if (!(current && current.getAttribute("src") === slide.src)) {
        var incoming = document.createElement("img");
        incoming.src = slide.src;
        incoming.alt = fill(copy[slide.altKey] || "");
        stage.appendChild(incoming);
        requestAnimationFrame(function () {
          requestAnimationFrame(function () { incoming.classList.add("is-on"); });
        });
        if (current) {
          current.classList.remove("is-on");
          window.setTimeout(function () {
            if (current.parentNode) current.remove();
          }, reduce ? 0 : 280);
        }
      } else if (current) {
        current.alt = fill(copy[slide.altKey] || "");
      }
      dots.forEach(function (dot, i) {
        var on = i === index;
        dot.classList.toggle("is-on", on);
        dot.setAttribute("aria-selected", on ? "true" : "false");
      });
      tabs.forEach(function (tab, i) {
        tab.classList.toggle("is-on", i === index);
      });
      arm();
    }

    function arm() {
      window.clearInterval(timer);
      if (reduce || zooming) return;
      timer = window.setInterval(function () { show(index + 1); }, 5200);
    }

    root.querySelector(".preview-prev").addEventListener("click", function () { show(index - 1); });
    root.querySelector(".preview-next").addEventListener("click", function () { show(index + 1); });
    dots.forEach(function (dot, i) {
      dot.addEventListener("click", function () { show(i); });
    });
    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { show(i); });
    });
    var dialog = document.getElementById("product-lightbox");
    var dialogImg = dialog && dialog.querySelector("img");
    root.addEventListener("mouseenter", function () { window.clearInterval(timer); });
    root.addEventListener("mouseleave", function () { if (!zooming) arm(); });
    if (dialog && dialogImg) {
      root.querySelector(".preview-zoom").addEventListener("click", function () {
        var current = stage.querySelector("img.is-on");
        if (!current) return;
        zooming = true;
        window.clearInterval(timer);
        dialogImg.src = current.getAttribute("src");
        dialogImg.alt = current.alt;
        dialog.showModal();
      });
      dialog.querySelector(".product-lightbox-close").addEventListener("click", function () {
        dialog.close();
      });
      dialog.addEventListener("click", function (event) {
        if (event.target === dialog) dialog.close();
      });
      dialog.addEventListener("close", function () {
        zooming = false;
        arm();
      });
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) window.clearInterval(timer);
      else arm();
    });
    document.addEventListener("modequay:lang", function () { show(index); });
    show(0);
  })();

  var canvas = document.getElementById("agent-field");
  if (!canvas) return;

  var ctx = canvas.getContext("2d");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var nodes = [];
  var packets = [];
  var width = 0;
  var height = 0;
  var dpr = 1;
  var running = true;
  var last = 0;

  function nodeCount() {
    return window.innerWidth < 760 ? 16 : 28;
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seed();
    draw();
  }

  function seed() {
    var count = nodeCount();
    nodes = [];
    packets = [];
    for (var i = 0; i < count; i++) {
      nodes.push({
        x: (0.08 + Math.random() * 0.84) * width,
        y: (0.08 + Math.random() * 0.84) * height,
        vx: (Math.random() - 0.5) * 0.16,
        vy: (Math.random() - 0.5) * 0.16,
        r: i % 5 === 0 ? 2.3 : 1.4,
        hub: i % 5 === 0
      });
    }
    for (var p = 0; p < Math.round(count * 0.7); p++) {
      packets.push(makePacket());
    }
  }

  function neighbors(index) {
    var origin = nodes[index];
    var list = [];
    for (var i = 0; i < nodes.length; i++) {
      if (i === index) continue;
      var dx = nodes[i].x - origin.x;
      var dy = nodes[i].y - origin.y;
      var dist = Math.hypot(dx, dy);
      if (dist < 210) list.push({ i: i, dist: dist });
    }
    list.sort(function (a, b) { return a.dist - b.dist; });
    return list.slice(0, 3);
  }

  function makePacket() {
    var from = Math.floor(Math.random() * nodes.length);
    var near = neighbors(from);
    var to = near.length ? near[Math.floor(Math.random() * near.length)].i : (from + 1) % nodes.length;
    return {
      from: from,
      to: to,
      t: Math.random(),
      speed: 0.12 + Math.random() * 0.18
    };
  }

  function step(dt) {
    nodes.forEach(function (node) {
      node.x += node.vx * dt * 60;
      node.y += node.vy * dt * 60;
      if (node.x < 20 || node.x > width - 20) node.vx *= -1;
      if (node.y < 20 || node.y > height - 20) node.vy *= -1;
    });
    packets.forEach(function (packet, index) {
      packet.t += packet.speed * dt;
      if (packet.t >= 1) packets[index] = makePacket();
    });
  }

  function drawGrid() {
    var gap = 48;
    ctx.strokeStyle = "rgba(243, 241, 235, 0.035)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var x = 0; x <= width; x += gap) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (var y = 0; y <= height; y += gap) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, width, height);
    drawGrid();

    for (var i = 0; i < nodes.length; i++) {
      var near = neighbors(i);
      for (var n = 0; n < near.length; n++) {
        if (near[n].i < i) continue;
        var a = nodes[i];
        var b = nodes[near[n].i];
        var alpha = Math.max(0.04, 0.18 - near[n].dist / 1200);
        ctx.strokeStyle = "rgba(198, 165, 106," + alpha + ")";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }

    if (!reduce) {
      packets.forEach(function (packet) {
        var a = nodes[packet.from];
        var b = nodes[packet.to];
        if (!a || !b) return;
        var x = a.x + (b.x - a.x) * packet.t;
        var y = a.y + (b.y - a.y) * packet.t;
        ctx.fillStyle = "rgba(224, 196, 138, 0.9)";
        ctx.beginPath();
        ctx.arc(x, y, 1.6, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    nodes.forEach(function (node) {
      ctx.fillStyle = node.hub ? "rgba(198, 165, 106, 0.92)" : "rgba(243, 241, 235, 0.5)";
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function loop(now) {
    if (!running) return;
    if (!last) last = now;
    var dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (!reduce) step(dt);
    draw();
    window.requestAnimationFrame(loop);
  }

  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      running = false;
      last = 0;
    } else if (!running) {
      running = true;
      window.requestAnimationFrame(loop);
    }
  });

  if (reduce) draw();
  else window.requestAnimationFrame(loop);
})();
