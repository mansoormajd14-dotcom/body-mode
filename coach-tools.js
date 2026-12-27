(() => {
  const prompts = {
    "Ask my coach": "Answer my fitness question.",
    "Workout review":
      "Review my logged session details and suggest one adjustment.",
    Recovery:
      "Based on my reported sleep, soreness and energy, suggest an easier session or rest. Ask for missing details.",
    "Weekly check-in":
      "Review my past week against my goals and ask a follow-up question.",
    "Plateau check":
      "Look for repeated loads and reps across different days. Distinguish lack of data from a possible plateau.",
    Recipe:
      "Create a recipe using my ingredients, portions and preferences. Flag allergens to check.",
    Schedule:
      "Create a weekly plan using my available time and equipment, including rest days.",
  };
  const visual = {
    form: "Form review · short video",
    reps: "Count reps · short video",
    fridge: "Fridge ideas",
    menu: "Restaurant menu",
    machine: "Identify gym equipment",
  };
  globalThis.mountCoach = ({
    body,
    el,
    data,
    rows,
    valid,
    persist,
    date,
    photo,
  }) => {
    const memory = (data.coach ??= { history: [] });
    body.innerHTML =
      "<p>General fitness ideas only. Check all estimates. Stop if movement hurts.</p><label>Coach style<select id=tone><option>Calm</option><option>Motivating</option><option>Direct</option></select></label><label>Goal and available equipment<input maxlength=240 id=goal></label><label><input type=checkbox id=memory> Remember goal, style and last three exchanges on this device</label><button id=forget>Forget saved conversation</button><label>What do you need?<select id=task>" +
      Object.keys(prompts)
        .map((k) => "<option>" + k + "</option>")
        .join("") +
      Object.entries(visual)
        .map(([k, v]) => '<option value="' + k + '">' + v + "</option>")
        .join("") +
      '</select></label><div id=source><input aria-label="Choose media" type=file id=media><p>Short clips are sampled into 16 still frames. Fast movements may be missed. No sound is sent. Review the image before sending. Avoid faces, personal details and bystanders.</p><img id=sample alt="Preview to be sent"></div><label>Question or details<textarea id=ask maxlength=700 rows=4></textarea></label><button id=dictate>Dictate question</button><label id=history><input type=checkbox id=include> Include up to 12 recent sets and this week’s summary</label><details><summary>Review text to send</summary><pre id=payload></pre></details><button id=send>Review & send</button><article id=answer aria-live=polite></article><button id=speak>Read aloud</button><button id=mute>Stop voice</button>';
    const field = el("#task"),
      preview = el("#sample"),
      input = el("#media"),
      reply = el("#answer"),
      ask = el("#ask"),
      goal = el("#goal"),
      remember = el("#memory");
    let revision = 0,
      recognition,
      url,
      video;
    goal.value = memory.goal || "";
    remember.checked = !!memory.enabled;
    el("#tone").value = memory.style || "Calm";
    reply.textContent =
      memory.history.at(-1)?.content || "Your answer will appear here.";
    function reset() {
      revision++;
      preview.removeAttribute("src");
      if (url) URL.revokeObjectURL(url);
      url = null;
      video?.removeAttribute("src");
      video = null;
    }
    function update() {
      const week = PulseCore.report(rows, date);
      const text = [
        prompts[field.value] || visual[field.value],
        "Style: " + el("#tone").value,
        "Goal: " + goal.value,
        ask.value,
      ];
      if (!visual[field.value] && el("#include").checked)
        text.push(
          "7 days: " +
            week.days +
            " training days, " +
            week.sets +
            " sets. Recent entries:",
          ...rows
            .slice(0, 12)
            .map(
              (r) =>
                r.date +
                " " +
                r.exercise_name +
                " " +
                r.weight_kg +
                " kg x " +
                r.reps,
            ),
        );
      const question = text.join("\n").slice(0, 2000),
        history =
          remember.checked && !visual[field.value] ? memory.history : [];
      el("#payload").textContent = [
        ...history.map((h) => h.content),
        question,
      ].join("\n");
      return { question, history };
    }
    function change() {
      if (recognition) endCall();
      reset();
      input.value = "";
      input.accept = ["form", "reps"].includes(field.value)
        ? "video/*"
        : "image/*";
      el("#source").hidden = !visual[field.value];
      el("#history").hidden = !!visual[field.value];
      update();
    }
    field.onchange = change;
    change();
    body.oninput = update;
    function forget() {
      revision++;
      if (recognition) endCall();
      memory.enabled = false;
      memory.history = [];
      delete memory.goal;
      delete memory.style;
      persist();
      update();
    }
    remember.onchange = () => {
      if (!remember.checked) forget();
    };
    el("#forget").onclick = () => {
      remember.checked = false;
      goal.value = "";
      ask.value = "";
      reply.textContent = "Saved chat cleared.";
      forget();
    };
    function event(node, key) {
      return new Promise((resolve, reject) => {
        const t = setTimeout(() => reject(Error("Video timed out.")), 8000);
        node["on" + key] = () => {
          clearTimeout(t);
          resolve();
        };
        node.onerror = () => {
          clearTimeout(t);
          reject(Error("Unsupported video."));
        };
      });
    }
    input.onchange = async () => {
      reset();
      const rev = revision;
      try {
        if (input.accept === "image/*") {
          const img = await photo(input, 1100);
          if (valid() && rev === revision) preview.src = img;
          return;
        }
        const file = input.files[0];
        if (!file || file.size > 50000000)
          throw Error("Choose a clip under 50 MB.");
        const v = (video = document.createElement("video"));
        v.muted = true;
        v.playsInline = true;
        v.preload = "auto";
        url = URL.createObjectURL(file);
        const ready = event(v, "loadedmetadata");
        v.src = url;
        await ready;
        if (!(v.duration > 0 && v.duration <= 12))
          throw Error("Choose a clip up to 12 seconds.");
        const c = document.createElement("canvas");
        c.width = c.height = 1280;
        const ctx = c.getContext("2d"),
          scale = 320 / Math.max(v.videoWidth, v.videoHeight),
          w = v.videoWidth * scale,
          h = v.videoHeight * scale;
        for (let i = 0; i < 16; i++) {
          if (!valid() || revision !== rev) return;
          const seek = event(v, "seeked");
          v.currentTime = ((i + 0.5) * v.duration) / 16;
          await seek;
          ctx.drawImage(
            v,
            (i % 4) * 320 + (320 - w) / 2,
            Math.floor(i / 4) * 320 + (320 - h) / 2,
            w,
            h,
          );
        }
        if (valid() && revision === rev)
          preview.src = c.toDataURL("image/jpeg", 0.79);
      } catch (e) {
        if (valid() && revision === rev) reply.textContent = e.message;
      }
    };
    el("#send").onclick = async (e) => {
      if (callActive) endCall();
      const button = e.currentTarget,
        task = field.value,
        media = visual[task],
        payload = update();
      if (media && !preview.src) {
        reply.textContent = "Choose media and wait for the preview.";
        return;
      }
      if (
        !confirm(
          "Send the reviewed text" +
            (media ? " and preview image" : "") +
            " via Supabase to OpenAI?",
        )
      )
        return;
      button.disabled = true;
      reply.textContent = "Working…";
      const rev = revision;
      try {
        const result = await authClient.functions.invoke(
          media ? "food-estimate" : "ai-coach",
          {
            body: media
              ? {
                  task,
                  context: payload.question,
                  image: preview.src,
                  consent: true,
                }
              : payload,
          },
        );
        if (!valid() || rev !== revision) return;
        if (result.error || !result.data?.reply)
          throw Error("Coach unavailable. Please try again later.");
        reply.textContent = result.data.reply;
        if (remember.checked && !media) {
          memory.enabled = true;
          memory.style = el("#tone").value;
          memory.goal = goal.value;
          memory.history = [
            ...payload.history,
            { role: "user", content: payload.question },
            { role: "assistant", content: result.data.reply },
          ].slice(-6);
          persist();
          update();
        }
      } catch (e) {
        if (valid() && rev === revision) reply.textContent = e.message;
      } finally {
        button.disabled = false;
      }
    };
    let callActive = false,
      turns = [];
    const call = document.createElement("button");
    call.textContent = "Start voice conversation";
    el("#dictate").after(call);
    function endCall() {
      callActive = false;
      turns = [];
      call.textContent = "Start voice conversation";
      recognition?.abort();
      window.speechSynthesis?.cancel();
    }
    function listen() {
      if (!valid() || !callActive) return;
      const rec = (recognition = new Speech());
      rec.lang = navigator.language;
      let heard = false;
      rec.onerror = () => {
        if (callActive) {
          endCall();
          reply.textContent = "Microphone unavailable or no speech detected.";
        }
      };
      rec.onend = () => {
        if (!heard && callActive && recognition === rec) endCall();
      };
      rec.onresult = async (event) => {
        heard = true;
        if (!valid() || !callActive || recognition !== rec) return;
        const question = event.results[0][0].transcript.slice(0, 700);
        ask.value = question;
        reply.textContent = "Working…";
        try {
          const result = await authClient.functions.invoke("ai-coach", {
            body: { question, history: turns },
          });
          if (!valid() || !callActive || recognition !== rec) return;
          if (result.error || !result.data?.reply) throw Error();
          reply.textContent = result.data.reply;
          turns = [
            ...turns,
            { role: "user", content: question },
            { role: "assistant", content: result.data.reply },
          ].slice(-6);
          const voice = new SpeechSynthesisUtterance(result.data.reply);
          voice.lang = navigator.language;
          voice.onend = () => {
            if (recognition === rec) listen();
          };
          voice.onerror = () => {
            if (recognition === rec) endCall();
          };
          speechSynthesis.speak(voice);
        } catch {
          if (recognition === rec) {
            endCall();
            reply.textContent = "Coach unavailable.";
          }
        }
      };
      try {
        rec.start();
        reply.textContent = "Listening…";
      } catch {
        endCall();
      }
    }
    call.onclick = () => {
      if (callActive) {
        endCall();
        reply.textContent = "Voice conversation ended.";
        return;
      }
      if (
        !confirm(
          "Until you stop, device speech services process audio. Each transcript and up to three previous turns are sent automatically via Supabase to OpenAI. No images or logs are included. Continue?",
        )
      )
        return;
      callActive = true;
      call.textContent = "End voice conversation";
      listen();
    };
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    call.disabled = !Speech || !window.speechSynthesis;
    document.addEventListener("visibilitychange", stopHidden);
    function stopHidden() {
      if (document.hidden && callActive) endCall();
    }
    el("#dictate").disabled = !Speech;
    el("#dictate").onclick = () => {
      if (callActive) endCall();
      if (
        !confirm(
          "Use your device speech service? Audio may be processed by your browser provider.",
        )
      )
        return;
      recognition?.abort();
      recognition = new Speech();
      recognition.lang = navigator.language;
      recognition.onresult = (e) => {
        ask.value = e.results[0][0].transcript.slice(0, 700);
        update();
      };
      recognition.onerror = () =>
        (reply.textContent = "Voice unavailable. Type your question.");
      recognition.start();
    };
    el("#speak").disabled = !window.speechSynthesis;
    el("#speak").onclick = () => {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(reply.textContent);
      u.lang = /[ء-ي]/.test(u.text) ? "ar" : "en-US";
      speechSynthesis.speak(u);
    };
    el("#mute").onclick = () => window.speechSynthesis?.cancel();
    return () => {
      document.removeEventListener("visibilitychange", stopHidden);
      endCall();
      reset();
      recognition?.abort();
      window.speechSynthesis?.cancel();
    };
  };
})();
