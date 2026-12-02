"use strict";

(async function () {
  const params = new URLSearchParams(location.search);
  const plan = BODY_MODE_PLANS.includes(params.get("plan")) ? params.get("plan") : "beginner";
  const listing = "courses.html?plan=" + plan;
  const reading = document.body.hasAttribute("data-lesson-page");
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
    const back = link("Back to " + planTitle(plan) + " lessons", listing);
    back.className = "lesson-action";
    nav.append(back);
  } else {
    for (const tier of BODY_MODE_PLANS) {
      const anchor = link(planTitle(tier), "courses.html?plan=" + tier);
      anchor.className = "btn";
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

    if (reading) {
      const index = result.data.findIndex(lesson =>
        lesson.plan === params.get("tier") && String(lesson.position) === params.get("lesson"));
      if (index < 0) {
        status.textContent = "This lesson is unavailable in this course.";
        return;
      }
      const lesson = result.data[index];
      title.textContent = lesson.title;
      document.title = lesson.title + " | Body Mode";
      const article = document.createElement("article");
      const label = document.createElement("p");
      label.className = "eyebrow";
      label.textContent = planTitle(lesson.plan) + " · Lesson " + lesson.position;
      const steps = document.createElement("ol");
      for (const step of lesson.steps) {
        const item = document.createElement("li");
        item.textContent = step;
        steps.append(item);
      }
      article.append(label, steps);
      lessons.append(article);
      const pagination = document.createElement("nav");
      pagination.setAttribute("aria-label", "Lesson navigation");
      if (index > 0) pagination.append(link("Previous lesson", lessonHref(result.data[index - 1])));
      if (index + 1 < result.data.length) pagination.append(link("Next lesson", lessonHref(result.data[index + 1])));
      for (const anchor of pagination.children) anchor.className = "lesson-action";
      lessons.append(pagination);
    } else {
      for (const tier of BODY_MODE_PLANS) {
        const entries = result.data.filter(lesson => lesson.plan === tier);
        if (!entries.length) continue;
        const group = document.createElement("article");
        const heading = document.createElement("h2");
        heading.textContent = planTitle(tier) + " lessons";
        const list = document.createElement("ol");
        for (const lesson of entries) {
          const item = document.createElement("li");
          item.append(link(lesson.title, lessonHref(lesson)));
          list.append(item);
        }
        group.append(heading, list);
        lessons.append(group);
      }
    }
    status.hidden = true;
    tools.hidden = false;
  } catch (error) {
    console.error("Course access check failed:", error);
    status.textContent = "We couldn’t check your course access. Refresh the page to try again.";
  }
})();
