"use strict";

(function () {
  function pageLanguage() {
    return typeof getLanguage === "function"
      ? getLanguage()
      : localStorage.getItem("bodymode_language") || "en";
  }

  function translatePage() {
    const lang = pageLanguage();
    const arabic = lang === "ar";
    document.documentElement.lang = arabic ? "ar" : lang;
    document.documentElement.dir = arabic ? "rtl" : "ltr";
    document.querySelectorAll("[data-page-en][data-page-ar]").forEach(el => {
      el.textContent = arabic ? el.dataset.pageAr : el.dataset.pageEn;
    });
    document.querySelectorAll("[data-placeholder-en][data-placeholder-ar]").forEach(el => {
      el.placeholder = arabic ? el.dataset.placeholderAr : el.dataset.placeholderEn;
    });
  }

  window.bodyModePageText = (english, arabic) => pageLanguage() === "ar" ? arabic : english;
  document.addEventListener("bodymode:languagechange", translatePage);
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", translatePage, { once: true });
  } else {
    translatePage();
  }
})();
