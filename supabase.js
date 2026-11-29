const SUPABASE_URL = "https://fwqrmzzxfucamfiznqvp.supabase.co";
const SUPABASE_KEY = "sb_publishable_AX9Lq2_QrG8IqhQ45nj3dg_AzbnfOH1";

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
// Make Supabase available to all Body Mode scripts
window.supabaseClient = supabaseClient;

function isMissingBodyModeSession(error) {
  return error?.name === "AuthSessionMissingError" ||
    error?.code === "session_not_found" ||
    error?.code === "session_expired";
}
