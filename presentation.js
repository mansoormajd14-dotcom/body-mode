"use strict";

const catalog = document.querySelector("#courses .course-grid");
let planCount;
if (catalog && document.documentElement.lang === "en") {
  const count = catalog.querySelectorAll("[data-join]").length;
  if (count) {
    const summary = document.createElement("p");
    summary.className = "plan-count";
    planCount = document.createElement("span");
    planCount.textContent = count;
    summary.append(planCount, " subscription plans");
    catalog.before(summary);
  }
}

if (matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-entered", "");
        observer.unobserve(entry.target);
        if (entry.target === catalog && planCount) {
          const total = Number(planCount.textContent);
          const started = performance.now();
          const update = now => {
            if (document.documentElement.lang !== "en" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
              planCount.textContent = total;
              return;
            }
            const progress = Math.min((now - started) / 420, 1);
            planCount.textContent = Math.max(1, Math.ceil(progress * total));
            if (progress < 1) requestAnimationFrame(update);
          };
          requestAnimationFrame(update);
        }
      }
    }, { threshold: 0.12 });
    document.querySelectorAll(".bodymode-hero ~ .courses .course-grid, [data-reveal]")
      .forEach(element => observer.observe(element));
  }

  if (matchMedia("(min-width: 751px) and (hover: hover) and (pointer: fine)").matches) {
    const hero = document.querySelector(".bodymode-hero");
    if (hero) {
      let frame;
      addEventListener("scroll", () => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = null;
          if (scrollY < hero.offsetTop + hero.offsetHeight) {
            hero.style.setProperty("--hero-depth", Math.min(scrollY * 0.14, 55) + "px");
          }
        });
      }, { passive: true });
    }

    for (const card of document.querySelectorAll(".course-card")) {
      card.addEventListener("pointermove", event => {
        const box = card.getBoundingClientRect();
        card.style.setProperty("--card-x", (0.5 - (event.clientY - box.top) / box.height) * 7 + "deg");
        card.style.setProperty("--card-y", ((event.clientX - box.left) / box.width - 0.5) * 7 + "deg");
      });
      card.addEventListener("pointerleave", () => {
        card.style.removeProperty("--card-x");
        card.style.removeProperty("--card-y");
      });
    }
  }
}
