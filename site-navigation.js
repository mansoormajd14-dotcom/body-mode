"use strict";

for (const [index, navigation] of [...document.querySelectorAll("header.navbar > nav")].entries()) {
  const label = () => ({ ar: "القائمة", he: "תפריט" })[document.documentElement.lang] || "Menu";
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "site-menu-toggle";
  toggle.textContent = label();
  navigation.id ||= "bodymode-navigation-" + (index + 1);
  toggle.setAttribute("aria-controls", navigation.id);
  const setOpen = open => toggle.setAttribute("aria-expanded", String(open));
  setOpen(false);
  navigation.before(toggle);
  navigation.parentElement.classList.add("site-menu-ready");

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") === "false"));
  navigation.addEventListener("click", event => {
    const link = event.target.closest("a[href]");
    if (link && link.getAttribute("href").startsWith("#") && link.hash.length > 1 &&
        toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      if (toggle.getClientRects().length) toggle.focus();
    }
  });
  navigation.parentElement.addEventListener("keydown", event => {
    if (event.key !== "Escape" || toggle.getAttribute("aria-expanded") !== "true" || !toggle.getClientRects().length) return;
    setOpen(false);
    toggle.focus();
  });
  document.addEventListener("bodymode:languagechange", () => { toggle.textContent = label(); });
}
