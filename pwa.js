(function () {
  "use strict";

  if (document.body.hasAttribute("data-auth-page")) return;

  var words = {
    en: { install: "Install app", how: "How to install", share: "Share", timer: "Rest timer", offline: "You're offline", online: "Back online", title: "Rest timer", start: "Start", pause: "Pause", reset: "Reset", close: "Close", copied: "Link copied", ios: "In Safari, tap Share, then Add to Home Screen.", browserInstall: "Open your browser menu and choose Install Body Mode or Add to Home Screen." },
    ar: { install: "ثبّت التطبيق", how: "طريقة التثبيت", share: "مشاركة", timer: "مؤقّت الراحة", offline: "أنت غير متصل بالإنترنت", online: "عاد الاتصال بالإنترنت", title: "مؤقّت الراحة", start: "ابدأ", pause: "إيقاف مؤقت", reset: "إعادة", close: "إغلاق", copied: "تم نسخ الرابط", ios: "افتح الموقع في Safari، اضغط مشاركة، ثم إضافة إلى الشاشة الرئيسية.", browserInstall: "افتح قائمة المتصفح واختر تثبيت Body Mode أو الإضافة إلى الشاشة الرئيسية." }
  };
  var deferredPrompt = null;
  var lang = (localStorage.getItem("bodymode_language") || document.documentElement.lang || "en").slice(0, 2);
  if (lang !== "ar") lang = "en";
  function text(key) { return words[lang][key]; }

  var style = document.createElement("style");
  style.textContent = [
    ".bm-tools{position:fixed;z-index:9998;right:16px;bottom:calc(16px + env(safe-area-inset-bottom));display:flex;align-items:center;gap:8px;padding:8px;background:#101010ee;border:1px solid #393939;border-radius:14px;box-shadow:0 8px 28px #0008;font:600 13px/1.2 Arial,sans-serif;}",
    ".bm-tools[dir=rtl]{right:auto;left:16px;}",
    "body{padding-bottom:82px!important}",
    ".bm-tools :is(button,a){border:1px solid #494949;border-radius:9px;background:#202020;color:#fff;padding:10px 12px;font:inherit;cursor:pointer;text-decoration:none;}",
    ".bm-tools :is(button,a):hover,.bm-tools :is(button,a):focus-visible,.bm-tools a[aria-current=page]{border-color:#e8bc50;color:#e8bc50;}",
    ".bm-tools button[hidden],.bm-app-links[hidden]{display:none!important}",
    ".bm-app-links{display:flex;justify-content:center;gap:6px;flex-wrap:wrap}",
    "body.bm-standalone{padding-bottom:calc(130px + env(safe-area-inset-bottom))!important}",
    ".bm-standalone .bm-tools{flex-wrap:wrap;justify-content:center;bottom:calc(10px + env(safe-area-inset-bottom))}",
    ".bm-standalone .bm-tools :is(button,a){min-height:44px;display:inline-flex;align-items:center;}",
    ".bm-tools .bm-install{background:#e8bc50;color:#111;border-color:#e8bc50;}",
    ".bm-tools .bm-install:hover,.bm-tools .bm-install:focus-visible{background:#ffd76e;color:#111;}",
    ".bm-tools .bm-offline{display:none;color:#ffd76e;padding:0 4px;}",
    ".bm-tools .bm-offline[data-show=true]{display:block;}",
    ".bm-modal{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:20px;background:#000b;font:16px/1.5 Arial,sans-serif;}",
    ".bm-modal[hidden]{display:none;}",
    ".bm-timer-card{width:min(100%,360px);padding:26px;border:1px solid #444;border-radius:18px;background:#151515;color:#fff;text-align:center;box-shadow:0 20px 60px #0009;}",
    ".bm-timer-card h2{margin:0 0 18px;color:#e8bc50;font-size:22px;}",
    ".bm-time{margin:16px 0 24px;font-size:64px;font-weight:800;font-variant-numeric:tabular-nums;}",
    ".bm-timer-actions{display:flex;justify-content:center;flex-wrap:wrap;gap:8px;}",
    ".bm-timer-actions button{border:1px solid #555;border-radius:9px;background:#222;color:#fff;padding:11px 14px;font:600 14px Arial,sans-serif;cursor:pointer;}",
    ".bm-timer-actions .bm-start{background:#e8bc50;color:#111;border-color:#e8bc50;}",
    "@media(max-width:520px){.bm-tools{right:10px;left:10px;bottom:10px;justify-content:center;gap:6px}.bm-tools[dir=rtl]{left:10px;right:10px}.bm-tools button{padding:10px 9px;font-size:12px}.bm-tools .bm-offline{font-size:11px}}",
    "@media(prefers-reduced-motion:reduce){.bm-tools *{scroll-behavior:auto!important}}"
  ].join("");
  document.head.appendChild(style);

  var tools = document.createElement("div");
  tools.className = "bm-tools";
  tools.setAttribute("role", "toolbar");
  tools.setAttribute("aria-label", "Body Mode app tools");
  var offline = document.createElement("span");
  offline.className = "bm-offline";
  offline.setAttribute("role", "status");
  var install = document.createElement("button");
  install.className = "bm-install";
  install.type = "button";
  var share = document.createElement("button");
  share.type = "button";
  var timerButton = document.createElement("button");
  timerButton.type = "button";
  var appLinks = document.createElement("nav");
  appLinks.className = "bm-app-links";
  var appPages = [
    ["/dashboard.html", "Dashboard", "لوحة التحكم"],
    ["/exercises.html", "Training", "التدريب"],
    ["/music.html", "Music", "الموسيقى"]
  ];
  appPages.forEach(function (page) {
    var link = document.createElement("a");
    link.href = page[0];
    if (location.pathname.replace(/\.html$/, "") === page[0].replace(/\.html$/, "")) {
      link.setAttribute("aria-current", "page");
    }
    if (page[0] === "/music.html") {
      link.target = "_blank";
      link.rel = "noopener";
    }
    appLinks.appendChild(link);
  });
  tools.append(offline, install, appLinks, share, timerButton);
  document.body.appendChild(tools);

  var modal = document.createElement("div");
  modal.className = "bm-modal";
  modal.hidden = true;
  modal.innerHTML = '<section class="bm-timer-card" role="dialog" aria-modal="true" aria-labelledby="bm-timer-title"><h2 id="bm-timer-title"></h2><div class="bm-time" aria-live="polite">01:00</div><div class="bm-timer-actions"><button type="button" class="bm-start"></button><button type="button" class="bm-reset"></button><button type="button" class="bm-close"></button></div></section>';
  document.body.appendChild(modal);
  var timeDisplay = modal.querySelector(".bm-time");
  var startButton = modal.querySelector(".bm-start");
  var resetButton = modal.querySelector(".bm-reset");
  var closeButton = modal.querySelector(".bm-close");
  var secondsLeft = 60;
  var timerInterval = null;

  function setLanguage() {
    lang = (document.documentElement.lang || "en").slice(0, 2);
    if (lang !== "ar") lang = "en";
    tools.dir = lang === "ar" ? "rtl" : "ltr";
    appLinks.setAttribute("aria-label", lang === "ar" ? "تنقل التطبيق" : "App navigation");
    appPages.forEach(function (page, index) {
      appLinks.children[index].textContent = page[lang === "ar" ? 2 : 1];
    });
    install.textContent = isAppleMobile() ? text("how") : text("install");
    share.textContent = text("share");
    timerButton.textContent = text("timer");
    modal.querySelector("#bm-timer-title").textContent = text("title");
    startButton.textContent = timerInterval ? text("pause") : text("start");
    resetButton.textContent = text("reset");
    closeButton.textContent = text("close");
    offline.textContent = text("offline");
    offline.setAttribute("data-show", String(!navigator.onLine));
  }

  function isAppleMobile() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }
  function isInstalled() {
    return window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  }
  function updateInstallVisibility() {
    var installed = isInstalled();
    install.hidden = installed;
    appLinks.hidden = !installed;
    document.body.classList.toggle("bm-standalone", installed);
  }
  function drawTime() {
    var mins = Math.floor(secondsLeft / 60);
    var secs = secondsLeft % 60;
    timeDisplay.textContent = String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }
  function stopTimer() {
    if (timerInterval) window.clearInterval(timerInterval);
    timerInterval = null;
    startButton.textContent = text("start");
  }

  install.addEventListener("click", async function () {
    if (isAppleMobile()) {
      window.alert(text("ios"));
      return;
    }
    if (!deferredPrompt) { window.alert(text("browserInstall")); return; }
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    deferredPrompt = null;
    updateInstallVisibility();
  });

  share.addEventListener("click", async function () {
    var data = { title: document.title, text: "Body Mode Fitness", url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(window.location.href);
        share.textContent = text("copied");
        window.setTimeout(setLanguage, 1800);
      }
    } catch (error) {
      if (error && error.name !== "AbortError") {
        try {
          await navigator.clipboard.writeText(window.location.href);
          share.textContent = text("copied");
          window.setTimeout(setLanguage, 1800);
        } catch (_) {}
      }
    }
  });

  var timerOpener = timerButton;
  function openTimer(event) {
    timerOpener = event.currentTarget;
    modal.hidden = false;
    drawTime();
    startButton.focus();
  }
  timerButton.addEventListener("click", openTimer);
  var inlineTimer = document.getElementById("open-training-timer");
  if (inlineTimer) inlineTimer.addEventListener("click", openTimer);
  startButton.addEventListener("click", function () {
    if (timerInterval) {
      stopTimer();
      return;
    }
    timerInterval = window.setInterval(function () {
      secondsLeft -= 1;
      drawTime();
      if (secondsLeft <= 0) {
        stopTimer();
        if ("vibrate" in navigator) navigator.vibrate(180);
      }
    }, 1000);
    startButton.textContent = text("pause");
  });
  resetButton.addEventListener("click", function () {
    stopTimer();
    secondsLeft = 60;
    drawTime();
  });
  closeButton.addEventListener("click", function () {
    stopTimer();
    modal.hidden = true;
    timerOpener.focus();
  });
  modal.addEventListener("click", function (event) {
    if (event.target === modal) closeButton.click();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !modal.hidden) closeButton.click();
  });

  window.addEventListener("online", function () {
    offline.setAttribute("data-show", "false");
  });
  window.addEventListener("offline", function () {
    offline.textContent = text("offline");
    offline.setAttribute("data-show", "true");
  });
  window.addEventListener("beforeinstallprompt", function (event) {
    event.preventDefault();
    deferredPrompt = event;
    updateInstallVisibility();
  });
  window.addEventListener("appinstalled", function () {
    deferredPrompt = null;
    updateInstallVisibility();
  });
  document.addEventListener("bodymode:languagechange", setLanguage);
  setLanguage();
  updateInstallVisibility();

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("/service-worker.js", { scope: "/" }).catch(function (error) {
        console.warn("Body Mode offline support could not start:", error);
      });
    });
  }
})();
