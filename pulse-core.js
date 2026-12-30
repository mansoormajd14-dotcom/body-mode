(function (root) {
  const day = (date, offset = 0) => {
    let d = new Date(date + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + offset);
    return d.toISOString().slice(0, 10);
  };
  function regions(name) {
    const id = root.BMDemo?.names.indexOf(name);
    const label = root.GymTools?.targets.get(id)?.primary;
    if (!label) return [muscle(name)];
    const keys = [];
    for(const [pattern,key] of [[/chest/i,"Chest"],[/Lats|back/,"Back"],[/delts|Serratus/,"Shoulders"],[/Biceps|Triceps|Brach/,"Arms"],[/Quads|Hamstrings|Calves/,"Legs"],[/Glutes/,"Glutes"],[/Core/,"Core"]])
      if(pattern.test(label))keys.push(key);
    return keys;
  }
  const muscle = (name) =>
    /squat|lunge|leg press|calf|leg curl|leg extension/i.test(name)
      ? "Legs"
      : /deadlift|bridge|hip thrust|good morning/i.test(name)
        ? "Glutes"
        : /row|pull.down|pulldown|pull.up|chin.up/i.test(name)
          ? "Back"
          : !/pike/i.test(name) && /chest|bench|push.up|fly/i.test(name)
            ? "Chest"
            : /shoulder|raise|pike|face pull/i.test(name)
              ? "Shoulders"
              : /curl|tricep|extension|dip/i.test(name)
                ? "Arms"
                : /plank|dead bug|bird dog/i.test(name)
                  ? "Core"
                  : "Other";
  function report(rows, date) {
    const week = rows.filter((r) => r.date >= day(date, -6) && r.date <= date),
      days = new Set(rows.map((r) => r.date));
    let streak = 0,
      byMuscle = {},
      records = [],
      best = new Map();
    while (days.has(day(date, -streak - (days.has(date) ? 0 : 1)))) streak++;
    for (const r of [...rows].sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        String(a.completed_at || "").localeCompare(
          String(b.completed_at || ""),
        ),
    )) {
      const m = muscle(r.exercise_name),
        score = Number(r.weight_kg) || 0,
        id = r.exercise_name + "_" + (score ? "load" : "reps"),
        val = score || Number(r.reps);
      if (best.has(id) && val > best.get(id) && week.includes(r))
        records.push([r.exercise_name, val, score ? "kg" : "reps"]);
      best.set(id, Math.max(val, best.get(id) || 0));
      if (week.includes(r)) for(const area of regions(r.exercise_name)) byMuscle[area] = (byMuscle[area] || 0) + 1;
    }
    return {
      streak,
      byMuscle,
      records,
      sets: week.length,
      days: new Set(week.map((r) => r.date)).size,
      volume: Math.round(week.reduce((n, r) => n + r.reps * r.weight_kg, 0)),
    };
  }
  function workout(minutes, gear, focus) {
    const pool = {
      home: [19, 3, 61, 51, 69, 62],
      dumbbells: [18, 14, 33, 21, 42, 1],
      gym: [17, 8, 0, 23, 12, 32],
    }[gear];
    return pool
      .filter(
        (i) =>
          focus === "all" ||
          ([19, 51, 69, 18, 21, 17, 23].includes(i) ? "lower" : "upper") ===
            focus,
      )
      .slice(0, Math.min(6, Math.floor(minutes / 4)));
  }
  function suggestion(last) {
    if (!last) return "Start with a comfortable load and log your first set.";
    let kg = Number(last.weight_kg),
      reps = Number(last.reps);
    if (kg > 0 && reps >= 12)
      return (
        "If the last set felt easy with good form, try " +
        Number((kg * 1.025).toFixed(2)) +
        " kg or repeat " +
        kg +
        " kg."
      );
    return (
      "Repeat " +
      reps +
      " reps" +
      (kg ? " at " + kg + " kg" : "") +
      ". If comfortable, try one extra rep."
    );
  }
  root.PulseCore = { day, muscle, regions, report, workout, suggestion };
})(globalThis);
