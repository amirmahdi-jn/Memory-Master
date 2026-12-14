(function () {
  "use strict";

  const CONFIG = {
    url: "https://github.com/amirmahdi-jn/Memory-Master/releases/download/v1.0/dots-and-boxes.apk",
    filename: "dots-and-boxes.apk",
    image: "./game.jpg",
    badge: "بازی جدید",
    title: "نقطه خط",
    description: "خط بکش، نقطه‌ها رو وصل کن و معماها رو حل کن!",
    cta: "دانلود بازی"
  };

  const CSS = `
    .promo-box {
      display: block;
      margin-top: 18px;
      background: linear-gradient(135deg, rgba(240,147,251,0.14), rgba(0,242,254,0.14));
      border: 1px solid rgba(255,255,255,0.18);
      border-radius: 22px;
      padding: 12px;
      text-decoration: none;
      color: inherit;
      position: relative;
      overflow: hidden;
      transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, opacity 0.2s;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }
    .promo-box:active {
      transform: scale(0.98);
      border-color: #00f2fe;
      box-shadow: 0 0 16px rgba(0,242,254,0.35);
    }
    .promo-box.is-loading { opacity: 0.75; pointer-events: none; }
    .promo-box.is-error   { border-color: #e74c3c; }
    .promo-badge {
      position: absolute;
      top: 12px;
      left: 12px;
      background: linear-gradient(135deg, #ffd700, #f093fb);
      color: #000;
      font-size: 10px;
      font-weight: bold;
      padding: 4px 10px;
      border-radius: 30px;
      z-index: 2;
      box-shadow: 0 2px 8px rgba(0,0,0,0.35);
    }
    .promo-img {
      width: 100%;
      height: 130px;
      object-fit: cover;
      border-radius: 14px;
      display: block;
      background: linear-gradient(135deg, #1e2a44, #0f172a);
    }
    .promo-img-fallback {
      width: 100%;
      height: 130px;
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #1e2a44, #0f172a);
      color: rgba(255,255,255,0.4);
      font-size: 40px;
      font-weight: bold;
    }
    .promo-info { display: flex; flex-direction: column; gap: 4px; margin-top: 10px; text-align: right; }
    .promo-title { font-size: 15px; font-weight: bold; color: #fff; }
    .promo-desc  { font-size: 11px; color: rgba(255,255,255,0.55); line-height: 1.5; }
    .promo-cta   {
      font-size: 12px;
      font-weight: bold;
      color: #00f2fe;
      margin-top: 4px;
      letter-spacing: 0.3px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
    }
    .promo-spinner {
      display: inline-block;
      width: 12px; height: 12px;
      border: 2px solid rgba(0,242,254,0.3);
      border-top-color: #00f2fe;
      border-radius: 50%;
      animation: promoSpin 0.8s linear infinite;
    }
    @keyframes promoSpin { to { transform: rotate(360deg); } }
  `;

  function esc(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function injectStyle() {
    if (document.getElementById("promo-box-style")) return;
    const style = document.createElement("style");
    style.id = "promo-box-style";
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  let isDownloading = false;

  async function downloadViaFetch(url, filename) {
    const res = await fetch(url, { mode: "cors", credentials: "omit" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const blob = await res.blob();
    triggerBlobDownload(blob, filename);
  }

  function triggerBlobDownload(blob, filename) {
    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = objUrl;
    a.download = filename || "download";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(objUrl);
    }, 1000);
  }

  function downloadViaDirectLink(url, filename) {
    const a = document.createElement("a");
    a.href = url;
    a.download = filename || "download";
    a.rel = "noopener noreferrer";
    a.style.display = "none";
    document.body.appendChild(a);
    a.click();
    setTimeout(() => document.body.removeChild(a), 1000);
  }

  function buildPromoElement() {
    const link = document.createElement("a");
    link.href = CONFIG.url;
    link.download = CONFIG.filename;
    link.rel = "noopener noreferrer";
    link.className = "promo-box";
    link.id = "promoBox";
    link.innerHTML = `
      <div class="promo-badge">${esc(CONFIG.badge)}</div>
      <img src="${esc(CONFIG.image)}" alt="${esc(CONFIG.title)}" class="promo-img" />
      <div class="promo-info">
        <div class="promo-title">${esc(CONFIG.title)}</div>
        <div class="promo-desc">${esc(CONFIG.description)}</div>
        <div class="promo-cta" data-cta>${esc(CONFIG.cta)}</div>
      </div>
    `;

    const img = link.querySelector("img");
    if (img) {
      img.addEventListener("error", function () {
        const fb = document.createElement("div");
        fb.className = "promo-img-fallback";
        fb.textContent = "🎮";
        this.replaceWith(fb);
      });
    }

    link.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (isDownloading) return;
      isDownloading = true;
      link.classList.remove("is-error");
      link.classList.add("is-loading");

      const ctaEl = link.querySelector("[data-cta]");
      const originalCta = ctaEl.innerHTML;
      ctaEl.innerHTML = `<span class="promo-spinner"></span> در حال دانلود...`;

      try {
        await downloadViaFetch(CONFIG.url, CONFIG.filename);
        ctaEl.innerHTML = "✅ دانلود شد.";
        setTimeout(() => { ctaEl.innerHTML = originalCta; }, 1800);
      } catch (err) {
        console.warn("[promo.js] fetch failed, fallback:", err);
        try {
          downloadViaDirectLink(CONFIG.url, CONFIG.filename);
          ctaEl.innerHTML = "✅ دانلود شد.";
          setTimeout(() => { ctaEl.innerHTML = originalCta; }, 1800);
        } catch (err2) {
          console.error("[promo.js] download failed:", err2);
          link.classList.add("is-error");
          ctaEl.innerHTML = "❌ خطا — دوباره تلاش کن.";
          setTimeout(() => { ctaEl.innerHTML = originalCta; }, 2000);
        }
      } finally {
        link.classList.remove("is-loading");
        isDownloading = false;
      }
    });

    return link;
  }

  function injectPromo() {
    const mainMenu = document.getElementById("mainMenu");
    if (!mainMenu) return false;
    if (mainMenu.querySelector("#promoBox")) return true;
    mainMenu.appendChild(buildPromoElement());
    return true;
  }

  function init() {
    injectStyle();
    if (injectPromo()) return;
    const obs = new MutationObserver(() => {
      if (injectPromo()) obs.disconnect();
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
