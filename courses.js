"use strict";

(async function () {
  const params = new URLSearchParams(location.search);
  const plan = BODY_MODE_PLANS.includes(params.get("plan")) ? params.get("plan") : "beginner";
  const reading = document.body.hasAttribute("data-lesson-page");
  if (!reading && !document.documentElement.classList.contains("show-course-library")) return;
  const tier = reading && BODY_MODE_PLANS.includes(params.get("tier")) ? params.get("tier") : plan;
  const listing = "courses.html?plan=" + tier;
  const planTitle = value => value[0].toUpperCase() + value.slice(1);
  const title = document.getElementById("course-title");
  const status = document.getElementById("course-status");
  const checkout = document.getElementById("course-checkout");
  const lessons = document.getElementById("course-lessons");
  const tools = document.getElementById("course-tools");
  const nav = document.getElementById("course-plans");

  function lessonHref(lesson) {
    return "lesson.html?" + new URLSearchParams({ plan, tier: lesson.plan, lesson: lesson.position });
  }

  function link(label, href) {
    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.textContent = label;
    return anchor;
  }

  title.textContent = reading ? "Lesson" : planTitle(plan) + " course";
  if (reading) {
    const back = link("Back to " + planTitle(tier) + " lessons", listing);
    back.className = "lesson-action";
    nav.append(back);
  } else {
    for (const tier of BODY_MODE_PLANS) {
      const anchor = link(planTitle(tier), "courses.html?plan=" + tier);
      anchor.className = tier === plan ? "btn" : "btn secondary";
      if (tier === plan) anchor.setAttribute("aria-current", "page");
      nav.append(anchor);
    }
  }

  try {
    const { data, error } = await supabaseClient.auth.getUser();
    if (error && !isMissingBodyModeSession(error)) throw error;
    if (!data?.user) {
      const next = reading ? bodyModeSafeNext("lesson.html" + location.search, listing) : listing;
      location.replace("login.html?next=" + encodeURIComponent(next));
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

    const entries = result.data.filter(lesson => lesson.plan === tier);
    if (reading) {
      const index = entries.findIndex(lesson => String(lesson.position) === params.get("lesson"));
      if (index < 0) {
        status.textContent = "This lesson is unavailable in this course.";
        return;
      }
      const lesson = entries[index];
      title.textContent = lesson.title;
      document.title = lesson.title + " | Body Mode";
      const article = document.createElement("article");
      article.className = "lesson-reading";
      const label = document.createElement("p");
      label.className = "eyebrow";
      label.textContent = planTitle(lesson.plan) + " · Lesson " + lesson.position;
      const heading = document.createElement("h2");
      heading.textContent = "What to do";
      const steps = document.createElement("ol");
      for (const step of lesson.steps) {
        const item = document.createElement("li");
        item.textContent = step;
        steps.append(item);
      }
      article.append(label, heading, steps);
      lessons.append(article);
      const pagination = document.createElement("nav");
      pagination.setAttribute("aria-label", "Lesson navigation");
      if (index > 0) pagination.append(link("Previous lesson", lessonHref(entries[index - 1])));
      if (index + 1 < entries.length) pagination.append(link("Next lesson", lessonHref(entries[index + 1])));
      for (const anchor of pagination.children) anchor.className = "lesson-action";
      lessons.append(pagination);
    } else {
      const heading = document.createElement("h2");
      heading.className = "course-list-heading";
      heading.textContent = "Lessons";
      const list = document.createElement("ol");
      list.className = "course-lesson-list";
      for (const lesson of entries) {
        const item = document.createElement("li");
        const card = link("", lessonHref(lesson));
        card.className = "course-lesson-card";
        const number = document.createElement("span");
        number.className = "course-lesson-number";
        number.textContent = "Lesson " + lesson.position;
        const name = document.createElement("strong");
        name.textContent = lesson.title;
        card.append(number, name);
        item.append(card);
        list.append(item);
      }
      lessons.append(heading, list);
    }
    status.hidden = true;
    tools.hidden = false;
  } catch (error) {
    console.error("Course access check failed:", error);
    status.textContent = "We couldn’t check your course access. Refresh the page to try again.";
  }
})();
