const SUPABASE_URL = "https://fwqrmzzxfucamfiznqvp.supabase.co";
const SUPABASE_KEY = "sb_publishable_AX9Lq2_QrG8IqhQ45nj3dg_AzbnfOH1";

const supabaseClient = window.supabase?.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
// Make Supabase available to all Body Mode scripts
window.supabaseClient = supabaseClient;

const BODY_MODE_PLANS = Object.freeze(['beginner', 'pro', 'premium']);
const BODY_MODE_RETURN_PAGES = new Set([
  'billing.html', 'courses.html', 'exercises.html', 'community.html',
  'dashboard.html', 'onboarding.html'
]);

function bodyModeSafeNext(value, fallback = 'dashboard.html') {
  if (typeof value !== 'string') return fallback;
  const [page, query] = value.split('?');
  if (!BODY_MODE_RETURN_PAGES.has(page)) return fallback;
  const plan = new URLSearchParams(query).get('plan');
  return ['billing.html', 'courses.html'].includes(page) && BODY_MODE_PLANS.includes(plan)
    ? page + '?plan=' + plan
    : page;
}

function bodyModeOAuthRedirect(nextPath) {
  const safeNext = bodyModeSafeNext(nextPath);
  const isWebPage = ["http:", "https:"].includes(window.location.protocol);
  const origin = isWebPage ? window.location.origin : "https://bodymode.net";
  const callback = new URL("/login.html", origin);
  callback.searchParams.set("next", safeNext);
  return callback.toString();
}

function isMissingBodyModeSession(error) {
  return error?.name === "AuthSessionMissingError" ||
    error?.code === "session_not_found" ||
    error?.code === "session_expired";
}
