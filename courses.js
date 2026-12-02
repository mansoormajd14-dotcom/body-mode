"use strict";

const requestedPlan = new URLSearchParams(location.search).get("plan");
if (document.body.hasAttribute("data-lesson-page") || BODY_MODE_PLANS.includes(requestedPlan)) {
  const planQuery = BODY_MODE_PLANS.includes(requestedPlan) ? "?plan=" + requestedPlan : "";
  location.replace("exercises.html" + planQuery);
}
