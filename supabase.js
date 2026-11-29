const SUPABASE_URL = "https://fwqrmzzxfucamfiznqvp.supabase.co";
const SUPABASE_KEY = "sb_publishable_AX9Lq2_QrG8IqhQ45nj3dg_AzbnfOH1";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
// Make Supabase available to all Body Mode scripts
window.supabaseClient = supabaseClient;

// Build a safe OAuth callback back to the page the member originally requested.
// When the project is opened directly from disk, use the production host instead
// of generating an unusable file:// redirect.
function bodyModeOAuthRedirect(nextPath) {
  const allowedPages = new Set([
    "billing.html",
    "exercises.html",
    "community.html",
    "dashboard.html",
    "onboarding.html"
  ]);
  const candidate = String(nextPath || "dashboard.html");
  const page = candidate.split("?")[0];
  const safeNext = allowedPages.has(page) ? candidate : "dashboard.html";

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
