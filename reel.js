globalThis.mountReel = (host, note, valid, summary) => {
  const action = document.createElement("button"),
    canvas = document.createElement("canvas"),
    save = document.createElement("a");
  if (!canvas.captureStream || !window.MediaRecorder) {
    note("Video export is unavailable in this browser.");
    return;
  }
  const mimeType = ["video/mp4", "video/webm"].find((t) =>
    MediaRecorder.isTypeSupported(t),
  );
  if (!mimeType) return;
  canvas.width = 720;
  canvas.height = 1280;
  canvas.hidden = true;
  action.textContent = "Create private before / after video";
  const replay=document.createElement("button");
  replay.textContent="Create monthly highlights video";
  host.append(action,replay,canvas,save);
  let stream, rec, link, frame;
  function clear() {
    cancelAnimationFrame(frame);
    if (rec?.state === "recording") rec.stop();
    stream?.getTracks().forEach((t) => t.stop());
    if (link) URL.revokeObjectURL(link);
    save.removeAttribute("href");
    save.textContent = "";
  }
  action.onclick=()=>record(false);
  replay.onclick=()=>record(true);
  async function record(stats) {
    const pics = [...host.querySelectorAll(".pulse-compare img")];
    if (!stats && !pics.every((i) => i.naturalWidth))
      return note("Choose both photos first.");
    if (
      !confirm(
        "Create a silent 6-second video here on this device? Nothing is uploaded.",
      )
    )
      return;
    clear();
    replay.disabled = action.disabled = true;
    host.querySelectorAll("input").forEach((f) => (f.disabled = true));
    try {
      const ctx = canvas.getContext("2d"),
        chunks = [],
        start = performance.now();
      canvas.hidden = false;
      stream = canvas.captureStream(24);
      rec = new MediaRecorder(stream, { mimeType });
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (!valid()) return;
        replay.disabled = action.disabled = false;
        host.querySelectorAll("input").forEach((f) => (f.disabled = false));
        if (!chunks.length) return note("Unable to export video.");
        link = URL.createObjectURL(new Blob(chunks, { type: mimeType }));
        save.href = link;
        save.download = "Body-Mode." + mimeType.split("/")[1];
        save.textContent = "Save video";
      };
      function render(now) {
        const t = Math.max(0, (now - start) / 1000),
          p = t < 3 ? 0 : 1,
          i = pics[p],
          scale = Math.min(680 / i.naturalWidth, 970 / i.naturalHeight);
        ctx.fillStyle = "#101214";
        ctx.fillRect(0, 0, 720, 1280);
        ctx.fillStyle = "#f9c359";
        ctx.font = "bold 36px Arial";
        ctx.fillText("BODY MODE", 36, 88);
        ctx.globalAlpha = Math.min(1, (t % 3) * 3, (3 - (t % 3)) * 3);
        if(stats){
          ctx.font="bold 148px Arial";
          ctx.fillText(String(p?summary.sets:summary.days),36,615,640);
          ctx.font="bold 64px Arial";
          ctx.fillStyle="#ffffff";
          ctx.fillText(p?"SETS LOGGED":"TRAINING DAYS",36,710,640);
          ctx.fillStyle="#f9c359";
          ctx.fillRect(36,790,648*Math.min(1,(t%3)/2),12);
        }else ctx.drawImage(
          i,
          (720 - i.naturalWidth * scale) / 2,
          (1280 - i.naturalHeight * scale) / 2,
          i.naturalWidth * scale,
          i.naturalHeight * scale,
        );
        ctx.globalAlpha = 1;
        ctx.font = "bold 66px Arial";
        ctx.fillText(stats ? summary.month : p ? "AFTER" : "BEFORE", 36, 1220);
        if (t >= 6) {
          rec.stop();
          return;
        }
        frame = requestAnimationFrame(render);
      }
      rec.start();
      render(start);
    } catch {
      clear();
      replay.disabled = action.disabled = false;
      host.querySelectorAll("input").forEach((f) => (f.disabled = false));
      note("Video export is not supported here.");
    }
  };
  return clear;
};
