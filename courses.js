"use strict";

(async function () {
  const requested = new URLSearchParams(location.search).get("plan");
  const plan = BODY_MODE_PLANS.includes(requested) ? requested : "beginner";
  const planTitle = value => value[0].toUpperCase() + value.slice(1);
  const status = document.getElementById("course-status");
  const checkout = document.getElementById("course-checkout");
  const lessons = document.getElementById("course-lessons");
  const tools = document.getElementById("course-tools");
  const nav = document.getElementById("course-plans");

  document.getElementById("course-title").textContent = planTitle(plan) + " course";
  for (const tier of BODY_MODE_PLANS) {
    const link = document.createElement("a");
    link.href = "courses.html?plan=" + tier;
    link.className = "btn";
    link.textContent = planTitle(tier);
    if (tier === plan) link.setAttribute("aria-current", "page");
    nav.append(link);
  }

  try {
    const { data, error } = await supabaseClient.auth.getUser();
    if (error && !isMissingBodyModeSession(error)) throw error;
    if (!data?.user) {
      location.replace("login.html?next=" + encodeURIComponent("courses.html?plan=" + plan));
      return;
    }

    const result = await supabaseClient.rpc("bodymode_get_course", { requested_plan: plan });
    if (result.error) throw result.error;
    if (!result.data.length) {
      status.textContent = "This course is locked for your account.";
      checkout.href = "billing.html?plan=" + plan;
      checkout.hidden = false;
      return;
    }

    for (const lesson of result.data) {
      const article = document.createElement("article");
      const heading = document.createElement("h2");
      heading.textContent = planTitle(lesson.plan) + " · " + lesson.title;
      const steps = document.createElement("ul");
      for (const step of lesson.steps) {
        const item = document.createElement("li");
        item.textContent = step;
        steps.append(item);
      }
      article.append(heading, steps);
      lessons.append(article);
    }
    status.hidden = true;
    tools.hidden = false;
    tools.querySelector("details").addEventListener("toggle", event => {
      const player = document.getElementById("spotify");
      if (!event.currentTarget.open || player.firstChild) return;
      const iframe = document.createElement("iframe");
      iframe.title = "Spotify workout playlist";
      iframe.src = "https://open.spotify.com/embed/playlist/37i9dQZF1DX76Wlfdnj7AP";
      iframe.width = "100%";
      iframe.height = "352";
      iframe.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
      iframe.allowFullscreen = true;
      player.append(iframe);
    });
  } catch (error) {
    console.error("Course access check failed:", error);
    status.textContent = "We couldn’t check your course access. Refresh the page to try again.";
  }
})();
