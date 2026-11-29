
/*
  BODY MODE — WORKOUT TRACKER
  Full replacement: workout-tracker.js

  Features:
  - Supabase workout_sets integration
  - Weight and reps controls
  - Complete Set
  - Delete Set
  - Previous set history
  - Finish Exercise
  - Start new session
  - Automatic Workout History updates
  - English / Arabic / Hebrew
  - Black and gold responsive design

  Required Supabase table: public.workout_sets
*/

(() => {
  "use strict";

  const TABLE = "workout_sets";

  const LIMITS = {
    minWeight: 0,
    maxWeight: 500,
    minReps: 1,
    maxReps: 50,
    maxSets: 20,
    weightStep: 2.5
  };

  const translations = {
    en: {
      brand: "BODY MODE",
      tracker: "WORKOUT TRACKER",
      sets: "Sets",
      weight: "Weight (kg)",
      reps: "Repetitions",
      previous: "Previous Set",
      noPrevious: "No previous sets",
      complete: "Complete Set",
      finish: "Finish Exercise",
      finished: "Exercise Completed",
      restart: "Start New Session",
      completed: "Completed Sets",
      empty: "No sets recorded yet.",
      loading: "Loading workout...",
      saving: "Saving...",
      deleting: "Deleting...",
      login: "Please log in to track workouts.",
      invalid: "Enter 0–500 kg and 1–50 whole-number reps.",
      error: "Something went wrong.",
      saved: "Set saved successfully.",
      deleted: "Set deleted.",
      delete: "Delete set",
      retry: "Try Again",
      finishHint: "All sets completed!",
      session: "Training Session",
      increaseWeight: "Increase weight",
      decreaseWeight: "Decrease weight",
      increaseReps: "Increase repetitions",
      decreaseReps: "Decrease repetitions"
    },

    ar: {
      brand: "BODY MODE",
      tracker: "متابعة التمارين",
      sets: "المجموعات",
      weight: "الوزن (كغم)",
      reps: "التكرارات",
      previous: "آخر مجموعة سابقة",
      noPrevious: "لا توجد مجموعات سابقة",
      complete: "تسجيل المجموعة",
      finish: "إنهاء التمرين",
      finished: "اكتمل التمرين",
      restart: "بدء جلسة جديدة",
      completed: "المجموعات المكتملة",
      empty: "لم تسجّل أي مجموعة بعد.",
      loading: "جارٍ تحميل التمرين...",
      saving: "جارٍ الحفظ...",
      deleting: "جارٍ الحذف...",
      login: "سجّل دخولك لمتابعة تمارينك.",
      invalid: "الوزن من 0 إلى 500 والتكرارات من 1 إلى 50.",
      error: "حدث خطأ.",
      saved: "تم حفظ المجموعة.",
      deleted: "تم حذف المجموعة.",
      delete: "حذف المجموعة",
      retry: "إعادة المحاولة",
      finishHint: "أكملت جميع المجموعات!",
      session: "جلسة التدريب",
      increaseWeight: "زيادة الوزن",
      decreaseWeight: "تقليل الوزن",
      increaseReps: "زيادة التكرارات",
      decreaseReps: "تقليل التكرارات"
    },

    he: {
      brand: "BODY MODE",
      tracker: "מעקב אימונים",
      sets: "סטים",
      weight: "משקל (ק״ג)",
      reps: "חזרות",
      previous: "סט קודם",
      noPrevious: "אין סטים קודמים",
      complete: "שמור סט",
      finish: "סיים תרגיל",
      finished: "התרגיל הושלם",
      restart: "התחל אימון חדש",
      completed: "סטים שהושלמו",
      empty: "עדיין לא נרשמו סטים.",
      loading: "טוען אימון...",
      saving: "שומר...",
      deleting: "מוחק...",
      login: "יש להתחבר כדי לעקוב אחר האימון.",
      invalid: "משקל 0–500 ק״ג וחזרות 1–50.",
      error: "אירעה שגיאה.",
      saved: "הסט נשמר.",
      deleted: "הסט נמחק.",
      delete: "מחק סט",
      retry: "נסה שוב",
      finishHint: "כל הסטים הושלמו!",
      session: "אימון",
      increaseWeight: "הגדל משקל",
      decreaseWeight: "הקטן משקל",
      increaseReps: "הגדל חזרות",
      decreaseReps: "הקטן חזרות"
    }
  };

  function getLanguage() {
    let value = "en";

    try {
      value =
        typeof window.getLanguage === "function"
          ? window.getLanguage()
          : localStorage.getItem("bodymode_language") || "en";
    } catch (error) {
      console.warn("[BodyMode] Language fallback:", error);
    }

    return translations[value] ? value : "en";
  }

  function t(key) {
    return translations[getLanguage()][key] || key;
  }

  function escapeHTML(value) {
    return String(value).replace(
      /[&<>"']/g,
      character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      })[character]
    );
  }

  function getClient() {
    return window.supabaseClient;
  }

  function generateUUID() {
    if (window.crypto?.randomUUID) {
      return window.crypto.randomUUID();
    }

    throw new Error("Secure browser context required.");
  }

  function localDateKey() {
    const date = new Date();

    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, "0"),
      String(date.getDate()).padStart(2, "0")
    ].join("-");
  }

  function sessionStorageKey(userId, workoutKey) {
    return [
      "bodymode",
      "workout-session",
      userId,
      workoutKey,
      localDateKey()
    ].join(":");
  }

  function getSession(userId, workoutKey) {
    const key = sessionStorageKey(userId, workoutKey);

    let sessionId = localStorage.getItem(key);

    if (!sessionId) {
      sessionId = generateUUID();
      localStorage.setItem(key, sessionId);
    }

    return sessionId;
  }

  function setSession(userId, workoutKey, sessionId) {
    localStorage.setItem(
      sessionStorageKey(userId, workoutKey),
      sessionId
    );
  }

  function notifyHistory() {
    window.dispatchEvent(
      new Event("bodymode:workoutsetchanged")
    );
  }

  function injectStyles() {
    if (document.getElementById("bodymode-tracker-styles")) {
      return;
    }

    const style = document.createElement("style");

    style.id = "bodymode-tracker-styles";

    style.textContent = `
      .bm-tracker {
        --bm-gold: #e8bc50;
        --bm-bg: #141416;
        --bm-panel: #222225;
        --bm-border: #38383d;
        --bm-text: #f6f6f6;
        --bm-muted: #aaaab2;

        margin-top: 18px;
        padding: 18px;
        background: var(--bm-bg);
        border: 1px solid #514226;
        border-radius: 20px;
        color: var(--bm-text);
        font-family: inherit;
        width: 100%;
        min-width: 0;
      }

      .bm-tracker *,
      .bm-tracker *::before,
      .bm-tracker *::after {
        box-sizing: border-box;
      }

      .bm-tracker-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
        margin-bottom: 15px;
      }

      .bm-tracker-brand {
        color: var(--bm-gold);
        font-size: 11px;
        font-weight: 900;
        letter-spacing: 1.2px;
      }

      .bm-tracker-count {
        color: var(--bm-gold);
        font-size: 13px;
        font-weight: 800;
      }

      .bm-tracker-progress {
        display: flex;
        gap: 5px;
        margin-bottom: 16px;
      }

      .bm-tracker-progress span {
        height: 7px;
        flex: 1;
        background: #414146;
        border-radius: 20px;
        transition: background .2s ease;
      }

      .bm-tracker-progress span.completed {
        background: var(--bm-gold);
      }

      .bm-tracker-previous {
        background: #202023;
        border: 1px solid #343438;
        padding: 12px;
        border-radius: 12px;
        margin-bottom: 16px;
        font-size: 12px;
        color: var(--bm-muted);
      }

      .bm-tracker-previous strong {
        color: var(--bm-gold);
      }

      .bm-tracker-input-grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
      }

      .bm-tracker-field {
        min-width: 0;
        background: var(--bm-panel);
        padding: 12px;
        border: 1px solid #353539;
        border-radius: 15px;
      }

      .bm-tracker-field label {
        display: block;
        font-size: 12px;
        font-weight: 700;
        color: #c0c0c5;
        margin-bottom: 9px;
      }

      .bm-tracker-field input {
        display: block;
        width: 100%;
        min-width: 0;
        background: #111113;
        color: #fff;
        border: 1px solid #48484e;
        border-radius: 10px;
        padding: 12px 6px;
        font-size: 21px;
        font-weight: 800;
        text-align: center;
        outline: none;
        font-family: inherit;
      }

      .bm-tracker-field input:focus {
        border-color: var(--bm-gold);
        box-shadow: 0 0 0 2px rgba(232,188,80,.12);
      }

      .bm-tracker-adjust {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
        margin-top: 10px;
      }

      .bm-tracker-adjust button {
        background: #323237;
        color: #fff;
        border: 1px solid #505057;
        border-radius: 10px;
        padding: 9px;
        font-size: 20px;
        cursor: pointer;
        transition: background .15s ease;
      }

      .bm-tracker-adjust button:hover {
        background: #45454c;
      }

      .bm-tracker-action {
        display: block;
        width: 100%;
        margin-top: 15px;
        padding: 15px;
        border: 0;
        border-radius: 12px;
        background: var(--bm-gold);
        color: #111;
        font-family: inherit;
        font-size: 14px;
        font-weight: 900;
        cursor: pointer;
        transition: filter .15s ease;
      }

      .bm-tracker-action:hover:not(:disabled) {
        filter: brightness(1.08);
      }

      .bm-tracker button:disabled {
        opacity: .45;
        cursor: not-allowed;
      }

      .bm-tracker-message {
        margin: 11px 0 0;
        font-size: 12px;
        line-height: 1.5;
      }

      .bm-tracker-message.error {
        color: #ff9999;
      }

      .bm-tracker-message.success {
        color: #a2e4b5;
      }

      .bm-tracker-completed {
        text-align: center;
        padding: 20px 8px;
      }

      .bm-tracker-trophy {
        font-size: 37px;
        margin-bottom: 10px;
      }

      .bm-tracker-completed h3 {
        color: var(--bm-gold);
        margin: 0 0 8px;
        font-size: 19px;
      }

      .bm-tracker-sets {
        margin-top: 20px;
      }

      .bm-tracker-sets-title {
        font-size: 14px;
        font-weight: 800;
        margin-bottom: 11px;
        color: #fff;
      }

      .bm-tracker-set-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        padding: 12px;
        margin-top: 8px;
        background: #242428;
        border: 1px solid #36363b;
        border-radius: 11px;
      }

      .bm-tracker-set-name {
        color: var(--bm-gold);
        font-size: 12px;
        font-weight: 800;
      }

      .bm-tracker-set-value {
        font-size: 13px;
        font-weight: 700;
        color: #fff;
      }

      .bm-tracker-delete {
        background: transparent;
        border: 0;
        color: #ffaaaa;
        padding: 6px 8px;
        font-size: 17px;
        cursor: pointer;
      }

      .bm-tracker-empty {
        color: var(--bm-muted);
        font-size: 12px;
        margin: 10px 0;
      }

      @media (max-width: 390px) {
        .bm-tracker {
          padding: 12px;
        }

        .bm-tracker-input-grid {
          gap: 8px;
        }

        .bm-tracker-field {
          padding: 9px;
        }

        .bm-tracker-field input {
          font-size: 18px;
        }
      }
    `;

    document.head.appendChild(style);
  }

  function mount(container, options = {}) {
    if (!(container instanceof HTMLElement)) {
      throw new Error("Tracker container is required.");
    }

    injectStyles();

    const exerciseName = String(
      options.exerciseName || "Exercise"
    );

    const exerciseKey = String(
      options.exerciseKey || exerciseName
    );

    const workoutKey = String(
      options.workoutKey || "default-workout"
    );

    const targetSets = Math.min(
      LIMITS.maxSets,
      Math.max(1, Math.floor(Number(options.targetSets) || 3))
    );

    const state = {
      userId: null,
      sessionId: null,
      sets: [],
      previous: null,
      weight: "60",
      reps: "10",
      loading: true,
      busy: false,
      finished: false,
      destroyed: false,
      message: "",
      messageType: "",
      loadVersion: 0
    };

    const validInput = () => {
      const weight = Number(state.weight);
      const reps = Number(state.reps);

      return (
        state.weight.trim() !== "" &&
        state.reps.trim() !== "" &&
        Number.isFinite(weight) &&
        weight >= LIMITS.minWeight &&
        weight <= LIMITS.maxWeight &&
        Number.isInteger(reps) &&
        reps >= LIMITS.minReps &&
        reps <= LIMITS.maxReps
      );
    };

    function setMessage(message, type = "error") {
      state.message = message;
      state.messageType = type;
    }

    function clearMessage() {
      state.message = "";
      state.messageType = "";
    }

    function render() {
      if (state.destroyed) return;

      const completedCount = state.sets.length;
      const allCompleted = completedCount >= targetSets;

      const progress = Array.from(
        { length: targetSets },
        (_, index) => `
          <span class="${
            index < completedCount ? "completed" : ""
          }"></span>
        `
      ).join("");

      const previousText = state.previous
        ? `
          <strong>
            ${escapeHTML(state.previous.weight_kg)} kg
            ×
            ${escapeHTML(state.previous.reps)}
          </strong>
        `
        : escapeHTML(t("noPrevious"));

      let content = "";

      if (state.loading) {
        content = `
          <p class="bm-tracker-empty">
            ${escapeHTML(t("loading"))}
          </p>
        `;
      } else if (state.finished) {
        content = `
          <div class="bm-tracker-completed">
            <div class="bm-tracker-trophy">🏆</div>
            <h3>${escapeHTML(t("finished"))}</h3>
            <p class="bm-tracker-empty">
              ${escapeHTML(t("finishHint"))}
            </p>
          </div>

          <button
            type="button"
            class="bm-tracker-action"
            data-action="restart"
            ${state.busy ? "disabled" : ""}
          >
            ${escapeHTML(t("restart"))}
          </button>
        `;
      } else {
        content = `
          <div class="bm-tracker-input-grid">

            <div class="bm-tracker-field">
              <label>${escapeHTML(t("weight"))}</label>

              <input
                data-input="weight"
                type="number"
                inputmode="decimal"
                min="0"
                max="500"
                step="any"
                value="${escapeHTML(state.weight)}"
                ${state.busy ? "disabled" : ""}
              >

              <div class="bm-tracker-adjust">
                <button
                  type="button"
                  data-adjust="weight:-2.5"
                  aria-label="${escapeHTML(t("decreaseWeight"))}"
                  ${state.busy ? "disabled" : ""}
                >−</button>

                <button
                  type="button"
                  data-adjust="weight:2.5"
                  aria-label="${escapeHTML(t("increaseWeight"))}"
                  ${state.busy ? "disabled" : ""}
                >+</button>
              </div>
            </div>

            <div class="bm-tracker-field">
              <label>${escapeHTML(t("reps"))}</label>

              <input
                data-input="reps"
                type="number"
                inputmode="numeric"
                min="1"
                max="50"
                step="1"
                value="${escapeHTML(state.reps)}"
                ${state.busy ? "disabled" : ""}
              >

              <div class="bm-tracker-adjust">
                <button
                  type="button"
                  data-adjust="reps:-1"
                  aria-label="${escapeHTML(t("decreaseReps"))}"
                  ${state.busy ? "disabled" : ""}
                >−</button>

                <button
                  type="button"
                  data-adjust="reps:1"
                  aria-label="${escapeHTML(t("increaseReps"))}"
                  ${state.busy ? "disabled" : ""}
                >+</button>
              </div>
            </div>

          </div>

          <button
            type="button"
            class="bm-tracker-action"
            data-action="${allCompleted ? "finish" : "complete"}"
            ${
              state.busy ||
              (!allCompleted && !validInput()) ||
              !state.userId
                ? "disabled"
                : ""
            }
          >
            ${
              state.busy
                ? escapeHTML(t("saving"))
                : allCompleted
                  ? "✓ " + escapeHTML(t("finish"))
                  : "✓ " + escapeHTML(t("complete")) +
                    " " + (completedCount + 1)
            }
          </button>
        `;
      }

      const setRows = state.sets.map((set, index) => `
        <div class="bm-tracker-set-row">
          <span class="bm-tracker-set-name">
            ✓ ${escapeHTML(t("sets"))} ${index + 1}
          </span>

          <span class="bm-tracker-set-value">
            ${escapeHTML(set.weight_kg)} kg
            ×
            ${escapeHTML(set.reps)}
          </span>

          <button
            type="button"
            class="bm-tracker-delete"
            data-delete="${escapeHTML(set.id)}"
            aria-label="${escapeHTML(t("delete"))}"
            ${state.busy ? "disabled" : ""}
          >✕</button>
        </div>
      `).join("");

      container.innerHTML = `
        <section
          class="bm-tracker"
          dir="${getLanguage() === "en" ? "ltr" : "rtl"}"
        >

          <div class="bm-tracker-header">
            <span class="bm-tracker-brand">
              ${escapeHTML(t("brand"))}
              ·
              ${escapeHTML(t("tracker"))}
            </span>

            <span class="bm-tracker-count">
              ${completedCount}/${targetSets}
              ${escapeHTML(t("sets"))}
            </span>
          </div>

          <div class="bm-tracker-progress">
            ${progress}
          </div>

          <div class="bm-tracker-previous">
            ${escapeHTML(t("previous"))}:
            ${previousText}
          </div>

          ${content}

          ${
            state.message
              ? `
                <p
                  class="bm-tracker-message ${state.messageType}"
                  role="status"
                >
                  ${escapeHTML(state.message)}
                </p>
              `
              : ""
          }

          <div class="bm-tracker-sets">
            <div class="bm-tracker-sets-title">
              ${escapeHTML(t("completed"))}
            </div>

            ${
              state.sets.length
                ? setRows
                : `
                  <p class="bm-tracker-empty">
                    ${escapeHTML(t("empty"))}
                  </p>
                `
            }
          </div>

        </section>
      `;
    }

    async function load() {
      const version = ++state.loadVersion;

      state.loading = true;
      clearMessage();
      render();

      try {
        const sb = getClient();

        if (!sb) {
          throw new Error("Supabase client unavailable.");
        }

        const { data: auth, error: authError } =
          await sb.auth.getUser();

        if (authError) throw authError;

        if (!auth?.user) {
          state.userId = null;
          state.sets = [];
          setMessage(t("login"));
          return;
        }

        state.userId = auth.user.id;

        if (!state.sessionId) {
          state.sessionId = getSession(
            state.userId,
            workoutKey
          );
        }

        const [currentResult, previousResult] =
          await Promise.all([
            sb
              .from(TABLE)
              .select(
                "id,set_number,weight_kg,reps"
              )
              .eq("user_id", state.userId)
              .eq("session_id", state.sessionId)
              .eq("exercise_key", exerciseKey)
              .order("set_number", {
                ascending: true
              }),

            sb
              .from(TABLE)
              .select(
                "weight_kg,reps,completed_at"
              )
              .eq("user_id", state.userId)
              .eq("exercise_name", exerciseName)
              .neq("session_id", state.sessionId)
              .order("completed_at", {
                ascending: false
              })
              .limit(1)
          ]);

        if (currentResult.error) {
          throw currentResult.error;
        }

        if (previousResult.error) {
          throw previousResult.error;
        }

        if (version !== state.loadVersion) return;

        state.sets = currentResult.data || [];

        state.previous =
          previousResult.data?.[0] || null;

        if (state.sets.length > 0) {
          const last = state.sets[state.sets.length - 1];

          state.weight = String(last.weight_kg);
          state.reps = String(last.reps);
        }

        state.finished =
          state.sets.length >= targetSets;

      } catch (error) {
        console.error("[BodyMode Tracker] load", error);

        setMessage(
          `${t("error")} ${error.message || ""}`
        );
      } finally {
        if (version === state.loadVersion) {
          state.loading = false;
          render();
        }
      }
    }

    async function completeSet() {
      if (
        state.busy ||
        state.finished ||
        state.sets.length >= targetSets
      ) {
        return;
      }

      if (!validInput()) {
        setMessage(t("invalid"));
        render();
        return;
      }

      if (!state.userId || !state.sessionId) {
        setMessage(t("login"));
        render();
        return;
      }

      state.busy = true;
      clearMessage();
      render();

      try {
        const record = {
          user_id: state.userId,
          session_id: state.sessionId,
          exercise_key: exerciseKey,
          exercise_name: exerciseName,
          set_number: state.sets.length + 1,
          weight_kg: Number(state.weight),
          reps: Number(state.reps)
        };

        const { data, error } = await getClient()
          .from(TABLE)
          .insert(record)
          .select(
            "id,set_number,weight_kg,reps"
          )
          .single();

        if (error) throw error;

        state.sets.push(data);

        setMessage(t("saved"), "success");

        notifyHistory();

      } catch (error) {
        console.error("[BodyMode Tracker] save", error);

        setMessage(
          `${t("error")} ${error.message || ""}`
        );
      } finally {
        state.busy = false;
        render();
      }
    }

    async function deleteSet(id) {
      if (state.busy || !state.userId) return;

      const selected = state.sets.find(
        set => set.id === id
      );

      if (!selected) return;

      state.busy = true;
      clearMessage();
      render();

      try {
        const { error } = await getClient()
          .from(TABLE)
          .delete()
          .eq("id", id)
          .eq("user_id", state.userId);

        if (error) throw error;

        const remaining = state.sets.filter(
          set => set.id !== id
        );

        /*
          Renumber remaining sets to keep
          set_number contiguous.

          Example:
          1, 2, 3 -> delete 2 -> 1, 2
        */

        for (let index = 0; index < remaining.length; index++) {
          const correctNumber = index + 1;

          if (
            remaining[index].set_number !== correctNumber
          ) {
            const { error: updateError } =
              await getClient()
                .from(TABLE)
                .update({
                  set_number: correctNumber
                })
                .eq("id", remaining[index].id)
                .eq("user_id", state.userId);

            if (updateError) throw updateError;

            remaining[index].set_number = correctNumber;
          }
        }

        state.sets = remaining;
        state.finished = false;

        setMessage(t("deleted"), "success");

        notifyHistory();

      } catch (error) {
        console.error("[BodyMode Tracker] delete", error);

        setMessage(
          `${t("error")} ${error.message || ""}`
        );

        await load();
      } finally {
        state.busy = false;
        render();
      }
    }

    function adjustValue(key, change) {
      if (state.busy || state.finished) return;

      if (key === "weight") {
        const current = Number(state.weight) || 0;

        const next = Math.min(
          LIMITS.maxWeight,
          Math.max(
            LIMITS.minWeight,
            current + change
          )
        );

        state.weight = String(
          Math.round(next * 100) / 100
        );
      }

      if (key === "reps") {
        const current = Number(state.reps) || 1;

        const next = Math.min(
          LIMITS.maxReps,
          Math.max(
            LIMITS.minReps,
            Math.round(current + change)
          )
        );

        state.reps = String(next);
      }

      clearMessage();
      render();
    }

    function finishExercise() {
      if (state.sets.length < targetSets) return;

      state.finished = true;
      clearMessage();
      render();
    }

    async function restartSession() {
      if (
        state.busy ||
        !state.userId
      ) {
        return;
      }

      state.busy = true;

      const newSessionId = generateUUID();

      setSession(
        state.userId,
        workoutKey,
        newSessionId
      );

      state.sessionId = newSessionId;
      state.sets = [];
      state.finished = false;
      state.previous = null;

      state.busy = false;

      await load();
    }

    function handleInput(event) {
      const key = event.target?.dataset?.input;

      if (key === "weight") {
        state.weight = event.target.value;
      }

      if (key === "reps") {
        state.reps = event.target.value;
      }

      const actionButton = container.querySelector(
        '[data-action="complete"]'
      );

      if (actionButton) {
        actionButton.disabled =
          state.busy ||
          !state.userId ||
          !validInput();
      }
    }

    async function handleClick(event) {
      const button = event.target.closest("button");

      if (!button || !container.contains(button)) {
        return;
      }

      if (state.busy) return;

      const adjust = button.dataset.adjust;

      if (adjust) {
        const [key, amount] = adjust.split(":");

        adjustValue(key, Number(amount));
        return;
      }

      if (button.dataset.delete) {
        await deleteSet(button.dataset.delete);
        return;
      }

      const action = button.dataset.action;

      if (action === "complete") {
        await completeSet();
      }

      if (action === "finish") {
        finishExercise();
      }

      if (action === "restart") {
        await restartSession();
      }
    }

    function handleLanguageChange() {
      render();
    }

    container.addEventListener("input", handleInput);
    container.addEventListener("click", handleClick);

    window.addEventListener(
      "bodymode:languagechange",
      handleLanguageChange
    );

    load();

    return {
      reload: load,

      destroy() {
        state.destroyed = true;
        state.loadVersion++;

        container.removeEventListener(
          "input",
          handleInput
        );

        container.removeEventListener(
          "click",
          handleClick
        );

        window.removeEventListener(
          "bodymode:languagechange",
          handleLanguageChange
        );

        container.replaceChildren();
      }
    };
  }

  window.BodyModeTracker = {
    mount,
    version: "2.0.0"
  };

})();
