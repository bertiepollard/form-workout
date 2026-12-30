const $ = (s) => document.querySelector(s),
  modal = $("dialog"),
  main = $("main");
const state = JSON.parse(localStorage.formTracker || "null") || {
  plans: [],
  logs: [],
  goal: "",
  gear: "Gym",
  unit: "kg",
};
const save = () => {
  if (!state.work || !parseInt(state.rest)) state.until = 0;
  localStorage.formTracker = JSON.stringify(state);
};
const esc = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll('"', "&quot;");
const icon = (n) => '<i data-lucide="' + n + '"></i>',
  paint = () => lucide.createIcons();
const btn = (label, action, c = "") =>
  `<button class="${c}" onclick="${action}">${label}</button>`;
const select = (id, opts, v, action = "") =>
  `<select id="${id}" onchange="${action}">${opts.map((o) => `<option ${o == v ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
const tabs = ["Today", "Exercises", "Workout", "Routines", "History"],
  icons = ["house", "dumbbell", "activity", "calendar-days", "history"];
const goals = ["General fitness", "Strength", "Endurance", "Mobility"];
let equipment = "All equipment";
let tab = 0,
  query = "",
  muscle = "All muscles";
moves[2][0] = "Bent-Over Dumbbell Row";
moves[8][0] = "Glute Bridge";
moves[3][0] = "Push-Up";
for (const m of moves) if (m[2] == "body only") m[2] = "Bodyweight";
function popup(title, html) {
  modal.innerHTML =
    `<div class=row><h2>${title}</h2>${btn(icon("x"), "modal.close()", "icon")}</div>` +
    html;
  modal.showModal();
  modal.scrollTop = 0;
  paint();
}
function personal() {
  popup(
    "Settings",
    (state.goal
      ? btn(
          icon("user") + " Account & plans · " + (hasPlus() ? "Plus" : "Free"),
          "membership()",
          "full black",
        )
      : "") +
      `<p>Choose your focus for suggested workouts. Your profile and logs stay in this browser.</p>
 <label>Appearance${select("theme", ["Light", "Dark"], state.theme)}</label>
 <label>Rest after each set${select("rest", ["Off", "30 seconds", "60 seconds", "90 seconds", "120 seconds", "180 seconds"], state.rest)}</label>
 <label>Goal${select("goal", goals, state.goal)}</label>
 <label>Training location${select("gear", locations, state.gear, "showKit()")}</label>
 <p id=gearHint></p>
 <details id=kit onchange="showKit()"><summary>My equipment</summary>${choices.map((k) => `<label><input type=checkbox value="${k}" ${state.kit.includes(k) ? "checked" : ""}>${k}</label>`).join("")}</details>
 <label>Weight unit for new workouts${select("unit", ["kg", "lb"], state.unit)}</label>
 ${btn("Save preferences", "prefs()", "full lime")}`,
  );
  showKit();
}
function prefs() {
  state.kit = Array.from(
    document.querySelectorAll("#kit input:checked"),
    (x) => x.value,
  );
  for (let k of ["goal", "gear", "unit", "theme", "rest"])
    state[k] = $("#" + k).value;
  save();
  modal.close();
  render();
}
function promptPlan() {
  const s = `Suggest a beginner-friendly ${state.goal.toLowerCase()} session for a teen at ${state.gear}. Choose suitable exercises from this list: ${pool()
    .map((i) => moves[i][0])
    .join(
      ", ",
    )}. Include gentle warm-up, technique cues, comfortable reps and rest. Avoid maximal efforts. Ask about limitations first.`;
  popup(
    "Plan with ChatGPT",
    `<p>Copy this prompt and paste it into ChatGPT. Add your chosen exercises from the library. No history is shared.</p><p id=promptText>${s}</p>${btn("Copy prompt", "copyPrompt(this)", "full lime")}<p><a href="https://chatgpt.com/" target="_blank" rel=noopener>Open ChatGPT ↗</a></p>`,
  );
}
async function copyPrompt(b) {
  try {
    await navigator.clipboard.writeText($("#promptText").innerText);
    b.textContent = "Copied";
  } catch {
    b.textContent = "Select the text above to copy";
  }
}
const locations = ["Gym", "Home", "Bodyweight", "Home · limited equipment"];
if (state.gear === "Home · dumbbells") {
  state.gear = locations[3];
  state.kit = ["Dumbbells"];
}
if (state.gear === "Home · bodyweight") state.gear = "Bodyweight";
state.kit ??= [];
const names = {
  dumbbell: "Dumbbells",
  barbell: "Barbell + plates",
  kettlebells: "Kettlebell",
  bands: "Resistance bands",
  cable: "Cable machine",
  "foam roll": "Foam roller",
  "e-z curl bar": "EZ curl bar",
  "medicine ball": "Medicine ball",
  "exercise ball": "Exercise ball",
};
const extras = {
  "Flat bench": [
    0, 11, 13, 31, 38, 44, 52, 53, 55, 58, 65, 68, 76, 78, 79, 81, 86, 90, 97,
    100, 105, 109, 111, 114, 115, 126, 133, 149, 154, 160, 161, 163, 177, 190,
    195, 198, 200, 201, 204, 205, 216, 225, 227, 233, 234, 238, 243, 246, 249,
    253, 256, 258, 260, 263, 283, 290, 302, 303, 315, 319, 323, 327, 340, 347,
    348,
  ],
  "Incline bench": [
    45, 72, 93, 134, 136, 146, 179, 183, 193, 196, 218, 236, 251, 277, 305, 314,
    346,
  ],
  "Decline bench": [88, 210, 295, 316, 343],
  "Preacher bench": [245, 248, 345],
  "Squat rack": [
    31, 40, 57, 80, 82, 86, 96, 103, 112, 114, 154, 160, 164, 179, 194, 228,
    249, 278, 315, 319, 327,
  ],
  "Resistance bands": [57, 294, 298, 327],
  "Pull-up bar": [120, 226, 285],
  "Dip bars": [279],
  Wall: [106, 122],
  Chair: [127, 211],
  Box: [57, 75, 131, 164],
  "Ankle strap": [43, 67],
  "Rope attachment": [116, 118, 242, 293],
  "BOSU ball": [261],
  "Band anchor": [59, 222, 250, 271, 332],
  "Weight plate": [219, 313],
  "Training partner": [42, 77, 87, 170, 239, 241],
  Board: [114],
  "Landmine attachment": [191, 307],
  "Fixed low bar": [181],
  Dumbbells: [347],
  "Smith machine": [314],
};
const requirements = moves.map(([title, , type], i) => {
  const primary =
    type === "machine"
      ? /Smith/.test(title)
        ? "Smith machine"
        : title.replace(/Machine /, "") + " machine"
      : names[type];
  const items = [
    primary,
    ...Object.keys(extras).filter((k) => extras[k].includes(i)),
  ];
  if (i === 127) return ["Chair"];
  if (i === 314) return ["Smith machine", "Incline bench"];
  if ([48, 63, 73, 95, 113, 128, 173, 186, 281].includes(i))
    items[0] = "Two kettlebells";
  return [...new Set(items.filter(Boolean))];
});
const choices = [
  "Dumbbells",
  "Flat bench",
  "Resistance bands",
  "Kettlebell",
  "Two kettlebells",
  "Pull-up bar",
  "Exercise ball",
  "Foam roller",
  "Medicine ball",
  "Barbell + plates",
  "EZ curl bar",
  "Incline bench",
  "Squat rack",
  "Wall",
  "Chair",
  "Dip bars",
  "Cable machine",
  "Ankle strap",
  "Band anchor",
  "Weight plate",
];
function needed(ids) {
  return (
    [...new Set(ids.flatMap((i) => requirements[i]))].join(" · ") ||
    "No equipment"
  );
}
function available(i) {
  return (
    state.gear === "Gym" ||
    requirements[i].every((k) =>
      state.gear === locations[3]
        ? state.kit.includes(k) ||
          (k === "Kettlebell" && state.kit.includes("Two kettlebells"))
        : state.gear === "Home" && ["Wall", "Chair"].includes(k),
    )
  );
}
function showKit() {
  const gear = $("#gear").value;
  $("#kit").hidden = gear !== locations[3];
  $("#gearHint").textContent =
    {
      Gym: "Assumes a fully equipped gym.",
      Bodyweight: "No equipment needed.",
      Home: "Floor space, a wall and a sturdy chair.",
    }[gear] || "Select everything you have. Leave blank for bodyweight only.";
  $("#kit summary").textContent =
    "My equipment (" +
    document.querySelectorAll("#kit input:checked").length +
    ")";
}
// Keep IDs 0–349 reserved for existing logs, plans and active sessions.
// Catalog rows are append-only. Custom IDs start at 10000.
const active = [],
  firstCustom = 10000;
state.custom ??= [];
const byName = new Map();
const legacyMedia = new Map();
const match = {
  "Bench Press (Dumbbell)": 0,
  "Squat (Bodyweight)": 1,
  "Bent Over Row (Dumbbell)": 2,
  "Push Up": 3,
  "Dead Bug": 4,
  "Bicep Curl (Dumbbell)": 5,
  "Squat (Dumbbell)": 6,
  "Lunge (Dumbbell)": 7,
  "Glute Bridge": 8,
  "Walking Lunge": 9,
  "Hammer Curl (Dumbbell)": 10,
  "Chest Fly (Dumbbell)": 11,
  Crunch: 12,
  "Incline Push Ups": 13,
  "Mountain Climber": 14,
  "Jumping Jack": 15,
  "High Knees": 16,
  "Bench Press (Barbell)": 31,
  "Leg Press (Machine)": 30,
  "Band Pullaparts": 51,
  "Bicep Curl (Barbell)": 311,
  "Deadlift (Barbell)": 335,
  "Romanian Deadlift (Barbell)": 274,
  "Squat (Barbell)": 103,
  "Kettlebell Goblet Squat": 168,
  "Bench Press (Smith Machine)": 109,
  "Incline Bench Press (Dumbbell)": 72,
  "Leg Extension (Machine)": 33,
  "Seated Cable Row - V Grip (Cable)": 32,
};
function equipmentFor(title, type) {
  const special = {
    Climbing: "Climbing wall and safety gear",
    Snowboarding: "Snowboard, boots, bindings and helmet",
    "Ab Wheel": "Ab wheel",
    "Walking Lunge (Sandbag)": "Sandbag",
    "Ball Slams": "Medicine ball",
    "Farmers Walk": "Dumbbells",
    "Bench Dip": "Flat bench",
    "Box Jump": "Box",
    "Decline Push Up": "Flat bench",
    "Sled Pull": "Sled",
    "Sled Push": "Sled",
    "Step Up": "Box",
    "Wall Sit": "Wall",
    "Jump Rope": "Jump rope",
    "Lateral Box Jump": "Box",
    "Wall Ball": "Medicine ball",
    "Ring Pull Up": "Rings",
    "Ring Push Up": "Rings",
  };
  const base =
    special[title] ||
    (/Smith Machine/i.test(title)
      ? "Smith machine"
      : /Cable/i.test(title)
        ? "Cable machine"
        : {
            none: null,
            plate: "Weight plate",
            resistance_band: "Resistance bands",
            suspension: "Suspension straps",
            machine: "Machine",
            kettlebell: "Kettlebell",
          }[type] || names[type]);
  let items = [base];
  if (
    /Pull Up|Chin Up|Hanging|Dead Hang/i.test(title) &&
    !/Ring|Assisted/.test(title)
  )
    items.push("Pull-up bar");
  if (/Incline/i.test(title) && !/machine|push up/i.test(title))
    items.push("Incline bench");
  else if (/Decline/i.test(title) && !/machine|push up/i.test(title))
    items.push("Decline bench");
  else if (
    /Bench Press|Hip Thrust|Bulgarian Split Squat|Incline Push Ups/.test(
      title,
    ) &&
    !title.includes("(Machine)")
  )
    items.push("Flat bench");
  if (/Dip/.test(title) && !base) items.push("Dip bars");
  if (/Ring /.test(title)) items.push("Rings");
  return [...new Set(items.filter(Boolean))];
}
function register(row, id, kit) {
  const [title, , type] = row;
  const source = match[title];
  moves[id] = row;
  requirements[id] = kit ?? equipmentFor(title, type);
  if (id < firstCustom && source !== undefined) {
    legacyMedia.set(id, source);
    requirements[id] = requirements[source];
    row[3] = moves[source][3];
    if (source < 2) {
      row[4] = moves[source][4];
      row[5] = moves[source][5];
    }
  }
  active.push(id);
  byName.set(title, id);
}
catalog.forEach((row, n) => register(row, 350 + n));
state.custom.forEach(({ row, kit }, n) => register(row, firstCustom + n, kit));
const muscleChoices = [...new Set(catalog.map((r) => r[1]))].sort();
const kitChoices = [
  ...new Set([...choices, ...active.flatMap((i) => requirements[i])]),
].sort();
let mine = false,
  videosOnly = false;
function createExercise() {
  if (atLimit("custom")) return;
  const options = muscleChoices.filter((m) => m !== "other");

  popup(
    "Create exercise",
    `<form id="newMove">
 <label>Exercise name<input id="customName" required maxlength=70 placeholder="e.g. Pause squat"></label>
 <label>Dominant muscle${select("primary", [...options, "Other"], "quadriceps")}</label>
 <div id="customPrimary" hidden><label>Dominant muscle name<input id="primaryText" maxlength="60" placeholder="e.g. Soleus"></label></div>
 <details class="multi"><summary>Helping muscles (optional)</summary><label><input id="otherHelpers" type="checkbox">Other</label>${checks(options, "helpers")}</details>
 <div id="customHelpers" hidden><label>Other helping muscles<input id="helperText" maxlength="180" placeholder="e.g. Gastrocnemius, tibialis posterior"></label><p>Separate names with commas.</p></div>
 <details class="multi"><summary>Equipment · leave blank for none</summary>${checks(kitChoices, "tools")}</details>
 <label>Track${select("track", ["Weight and reps", "Reps", "Duration", "Distance and duration", "Weight and duration"], "Weight and reps")}</label>
 <label>Instructions (optional)<textarea id="notes" maxlength=800 rows=3></textarea></label>
 <p>Saved in FORM on this device only.</p><button class="lime full">Save exercise</button></form>`,
  );
  $("#primary").onchange = () => {
    $("#customPrimary").hidden = $("#primary").value !== "Other";
    if (!$("#customPrimary").hidden) $("#primaryText").focus();
  };
  $("#otherHelpers").onchange = () => {
    $("#customHelpers").hidden = !$("#otherHelpers").checked;
    if ($("#otherHelpers").checked) {
      $("#otherHelpers").closest("details").open = false;
      $("#helperText").focus();
    }
  };
  $("#newMove").onsubmit = (event) => {
    event.preventDefault();
    const title = $("#customName").value.trim();
    if (
      !title ||
      active.some((i) => moves[i][0].toLowerCase() === title.toLowerCase())
    )
      return alert("Enter a unique exercise name.");
    const form = new FormData(event.target),
      primary =
        $("#primary").value === "Other"
          ? $("#primaryText").value.trim()
          : $("#primary").value,
      kit = form.getAll("tools");
    if (!primary) {
      $("#primaryText").focus();
      return alert("Enter the dominant muscle name.");
    }
    const extra = $("#otherHelpers").checked
      ? $("#helperText")
          .value.split(",")
          .map((m) => m.trim())
          .filter(Boolean)
      : [];
    if ($("#otherHelpers").checked && !extra.length) {
      $("#helperText").focus();
      return alert("Enter a helping muscle name.");
    }
    const seen = new Set([primary.toLowerCase()]);
    const helpers = [...form.getAll("helpers"), ...extra].filter((m) => {
      const key = m.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    const row = [
      title,
      primary,
      kit.join(" ") || "none",
      $("#notes").value.trim().split("\n").filter(Boolean),
      [primary],
      helpers,
      [
        "weight_reps",
        "reps_only",
        "duration",
        "distance_duration",
        "weight_duration",
      ][$("#track").selectedIndex],
    ];
    register(row, firstCustom + state.custom.length, kit);
    state.custom.push({ row, kit });
    save();
    query = "";
    muscle = "All muscles";
    equipment = "All equipment";
    videosOnly = false;
    mine = true;
    modal.close();
    go(1);
  };
}
function checks(items, name) {
  return items
    .map(
      (item) =>
        `<label><input type="checkbox" name="${name}" value="${item}">${item}</label>`,
    )
    .join("");
}
function fields(i, unit) {
  return (
    {
      duration: ["Seconds", ""],
      weight_duration: ["Seconds", unit],
      distance_duration: ["Seconds", "km"],
      steps_duration: ["Seconds", "Steps"],
      floors_duration: ["Seconds", "Floors"],
      short_distance_weight: ["Metres", unit],
      reps_only: ["Reps", ""],
      bodyweight_assisted: ["Reps", "Assist " + unit],
    }[moves[i][6]] || ["Reps", unit]
  );
}
// Only use catalog imagery, including for matched entries from older saved routines.
function displayId(i) {
  return i < 350
    ? ([...legacyMedia].find(([, old]) => old === i)?.[0] ?? i)
    : i;
}
function clip(i) {
  return clips[moves[displayId(i)][8]];
}
function media(i) {
  const [name, , , , , , , url, key] = moves[displayId(i)];
  if (key === "E23F1F2B" || key === "911A58D3") {
    return `<svg viewBox="0 0 100 100" role="img" aria-label="${esc(name)}" style="background:white"><svg width="100" height="100" overflow="hidden"><image href="sports.png" x="${key === "E23F1F2B" ? 0 : -100}" width="200" height="100"/></svg></svg>`;
  }
  if (!url) return `<span class=placeholder>${icon("dumbbell")}</span>`;
  return `<img loading="lazy" referrerpolicy="no-referrer" src="${esc(url)}" alt="${esc(name)}" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span hidden class="imageNotice">Image unavailable</span>`;
}
function playDemo(i) {
  const stage = modal.querySelector(".demo");
  const video = document.createElement("video");
  video.controls = true;
  video.playsInline = true;
  video.loop = true;
  video.muted = true;
  video.setAttribute("aria-label", moves[i][0] + " demonstration");
  video.onloadedmetadata = () => {
    video.defaultMuted = true;
  };
  video.onerror = () => {
    if (!video.isConnected) return;
    modal.querySelector(".playDemo").onclick = () => playDemo(i);
    stage.innerHTML = media(i);
    modal.querySelector(".playDemo").textContent = "Retry video";
    modal.querySelector(".clipMessage").textContent =
      "Video unavailable. Check your connection or try again later.";
  };
  video.src = clip(i);
  stage.replaceChildren(video);
  modal.querySelector(".clipMessage").textContent = "";
  modal.querySelector(".playDemo").textContent = "Show illustration";
  modal.querySelector(".playDemo").onclick = () => preview(i);

  video.play().catch(() => {});
}
modal.addEventListener("close", () => modal.querySelector("video")?.pause());
function pool() {
  const base = [
    "Squat (Bodyweight)",
    "Push Up",
    "Glute Bridge",
    "Dead Bug",
    "Walking Lunge",
    "Crunch",
    "Bird Dog",
    "Plank",
  ];
  const weighted = [
    "Bench Press (Dumbbell)",
    "Squat (Dumbbell)",
    "Band Pullaparts",
    "Kettlebell Goblet Squat",
    "Bent Over Row (Dumbbell)",
    "Bicep Curl (Dumbbell)",
    "Bent Over Row (Band)",
    "Lunge (Dumbbell)",
    "Bicep Curl (Barbell)",
  ];
  const gym = [
    "Leg Press (Machine)",
    "Bench Press (Dumbbell)",
    "Seated Cable Row - V Grip (Cable)",
    "Dead Bug",
    "Bicep Curl (Dumbbell)",
    "Glute Bridge",
  ];
  const plan =
    state.goal === "Mobility"
      ? ["Stretching", "Bird Dog", "Dead Bug", "Glute Bridge"]
      : state.goal === "Endurance"
        ? [
            "Jumping Jack",
            "High Knees",
            "Mountain Climber",
            "Running",
            "Walking Lunge",
          ]
        : state.gear === "Gym"
          ? gym
          : weighted;
  const ids = [
    ...new Set(
      [...plan, ...base]
        .map((n) => byName.get(n))
        .filter((i) => i !== undefined && available(i)),
    ),
  ];
  if (state.goal === "General fitness")
    return [
      ...new Set([
        ...ids.slice(0, 2),
        byName.get("Dead Bug"),
        byName.get("Glute Bridge"),
        ...ids,
      ]),
    ];
  return ids;
}
function suggestion() {
  let ids = pool(),
    offset =
      state.logs.filter((x) => x.goal === state.goal).length % ids.length;
  return [...ids, ...ids].slice(offset, offset + 4);
}
const dateKey = (d) => d.toDateString();
function due(p, d) {
  let a = new Date(p.date + "T00:00:00"),
    today = new Date(dateKey(d));
  return (
    today >= a &&
    (p.freq == "Daily" ||
      (p.freq == "Weekly"
        ? a.getDay() == d.getDay()
        : d.getDate() ==
          Math.min(
            a.getDate(),
            new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(),
          )))
  );
}
function home() {
  let now = new Date(),
    start = new Date(dateKey(now));
  start.setDate(now.getDate() - ((now.getDay() + 6) % 7));
  let logs = state.logs.filter((l) => l.time >= start),
    p = state.plans.findIndex(
      (r) =>
        due(r, now) &&
        !state.logs.some(
          (x) => x.plan === r.id && dateKey(new Date(x.time)) === dateKey(now),
        ),
    );
  let routine = state.plans[p],
    w = state.work,
    title =
      w?.name ||
      routine?.name ||
      {
        Strength: "Strength basics",
        Mobility: "Move & stretch",
        Endurance: "Cardio circuit",
      }[state.goal] ||
      "Full body essentials";
  let ids = w ? w.items.map((x) => x.id) : routine?.ids || suggestion();
  return `<div class=row><div><h1>Today</h1><p>${now.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</p></div>${btn(icon("plus") + (w ? " Workout" : " New workout"), "go(2)", "black")}</div>
 <div class=grid><article class=hero><div class=tag>${w ? "In progress" : routine ? "Scheduled today" : "Suggested workout"}</div><h2>${esc(title)}</h2><p>${ids.length} exercises · ${w ? "Active session" : routine ? routine.freq : state.gear}<br>Equipment · ${needed(ids)}</p>
 ${btn(icon("play") + (w ? "Resume workout" : "Start workout"), w ? "go(2)" : routine ? "startPlan(" + p + ")" : "startSuggested()", "lime")}</article>
 <article><div class=row><h2>This week</h2>${icon("calendar-days")}</div><div class=week>${[
   ..."MTWTFSS",
 ]
   .map((s, i) => {
     let d = new Date(start);
     d.setDate(d.getDate() + i);
     return `<div class="${dateKey(d) == dateKey(now) ? "today" : ""}">${s}<b>${logs.some((l) => dateKey(new Date(l.time)) == dateKey(d)) ? "✓" : d.getDate()}</b></div>`;
   })
   .join(
     "",
   )}</div><progress max="7" value="${new Set(logs.map((l) => dateKey(new Date(l.time)))).size}"></progress><b>${logs.length} workout${logs.length == 1 ? "" : "s"} completed</b><p>${logs.reduce((n, l) => n + l.items.reduce((t, x) => t + x.sets.length, 0), 0)} sets logged</p></article></div>
 <div class="row heading"><h2>Exercise library</h2>${btn("View all " + icon("arrow-right"), "go(1)", "link")}</div>${cards(state.gear === "Gym" ? ["Bench Press (Dumbbell)", "Squat (Bodyweight)", "Bent Over Row (Dumbbell)"].map((n) => byName.get(n)) : suggestion().slice(0, 3))}`;
}
function cards(ids) {
  return (
    "<div class=cards>" +
    ids
      .map((i) =>
        btn(
          (clip(i)
            ? '<span class="playMark" aria-label="Video available"></span>'
            : "") +
            media(i) +
            "<span class=plus>" +
            icon("plus") +
            "</span>" +
            esc(moves[i][0]) +
            "<small>" +
            esc(moves[i][1]) +
            " · " +
            needed([i]) +
            "</small>",
          "preview(" + i + ")",
          "tile",
        ),
      )
      .join("") +
    "</div>"
  );
}
function muscleSummary(i) {
  const [, , , , mainMuscles, helpers] = moves[i];
  const list = (items) =>
    items
      .map((word, i) => (i ? word : word[0].toUpperCase() + word.slice(1)))
      .join(", ");
  return `<div class="muscleSummary"><p><b>Dominant muscles</b>${esc(list(mainMuscles))}</p>${helpers.length ? `<p><b>Helping muscles</b>${esc(list(helpers))}</p>` : ""}</div>`;
}
function preview(i) {
  const [name, , , steps] = moves[i];
  const tracking = fields(i, state.unit).filter(Boolean).join(" + ");
  const hasImage = !!moves[displayId(i)][8];
  popup(
    esc(name),
    `<p>Equipment · ${needed([i])}</p>
 ${hasImage ? '<div class="demo">' + media(i) + "</div>" : ""}
 ${clip(i) ? btn(icon("play") + " Play demonstration", "playDemo(" + i + ")", "playDemo full black") + '<p class="clipMessage" role="status"></p>' : ""}
 ${muscleSummary(i)}<p>Track · ${tracking}</p>
 ${btn("+ Add to workout", "add(" + i + ")", "lime full")}
 ${
   steps.length
     ? "<ol>" +
       steps
         .filter((s) => !s.includes("calories"))
         .map((s) => "<li>" + esc(s) + "</li>")
         .join("") +
       "</ol>"
     : ""
 }`,
  );
}
function filter() {
  const norm = (s) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .replace(/s$/, "");
  let ids = active
    .filter((i) => (!mine || i >= firstCustom) && (!videosOnly || clip(i)))
    .filter(
      (i) =>
        (equipment === "All equipment" ||
          (equipment === "My setup"
            ? available(i)
            : equipment === "No equipment"
              ? !requirements[i].length
              : requirements[i].includes(equipment))) &&
        (muscle == "All muscles" ||
          moves[i][1] == muscle ||
          (i >= firstCustom && moves[i][5].includes(muscle))) &&
        query
          .trim()
          .split(/\s+/)
          .every((term) =>
            norm(
              [
                ...moves[i].slice(0, 3),
                ...moves[i][5],
                ...requirements[i],
              ].join(" "),
            ).includes(norm(term)),
          ),
    );
  $("#results").innerHTML = ids.length
    ? "<p>" + ids.length + " exercises</p>" + cards(ids)
    : "<p>No matches. Try another muscle or search term.</p>";
  paint();
}
function library() {
  return `<div class=row><h1>Exercises</h1>${btn("Workout (" + (state.work?.items.length || 0) + ")", "go(2)", "black")}</div><div class=pair>${btn("+ Create exercise", "createExercise()", "lime")}${btn(mine ? "All exercises" : "My exercises (" + state.custom.length + ")", "videosOnly=false;mine=!mine;query='';muscle='All muscles';equipment='All equipment';render()")}</div><div class=pair><input type=search placeholder="Search exercises" aria-label="Search exercises" value="${esc(query)}" oninput="query=this.value;filter()">${select("muscle", ["All muscles", ...new Set([...muscleChoices, ...state.custom.flatMap(({ row }) => [row[1], ...row[5]])])], muscle, "muscle=this.value;filter()")}</div><label>Equipment${select("equipment", ["All equipment", "My setup", "No equipment", ...kitChoices], equipment, "equipment=this.value;filter()")}</label>${mine ? "" : `<label class="videoOnly"><input type="checkbox" ${videosOnly ? "checked" : ""} onchange="videosOnly=this.checked;filter()">Videos only</label>`}<div id=results></div>`;
}
function makeItem(id) {
  return { id, sets: [{ reps: "", weight: "", done: false }] };
}
function start(name, ids, plan) {
  if (
    state.work?.items.length &&
    !confirm("Replace the current unfinished workout?")
  )
    return;
  state.work = {
    name,
    items: ids.map(makeItem),
    plan,
    goal: state.goal,
    unit: state.unit,
  };
  save();
  go(2);
}
function startSuggested() {
  start(state.goal + " session", suggestion());
}
function startPlan(i) {
  let p = state.plans[i];
  start(p.name, p.ids, p.id);
}
function add(i) {
  state.work ??= {
    name: "My workout",
    items: [],
    unit: state.unit,
    goal: state.goal,
  };
  state.work.items.push(makeItem(i));
  save();
  modal.close();
  go(2);
}
function workout() {
  let w = state.work;
  if (!w?.items.length)
    return (
      "<h1>Workout</h1><section><h2>Build your workout</h2><p>Preview an exercise to add it to your session.</p>" +
      btn("Browse exercises", "go(1)", "full lime") +
      btn("Use suggested workout", "startSuggested()", "full") +
      btn("Personalised planner · Plus", "planner()", "full") +
      btn("Get a prompt to copy into ChatGPT", "promptPlan()", "full link") +
      "</section>"
    );
  return `<div class=row><h1>Workout</h1>${btn("Discard", "if(confirm('Discard your workout?')){state.work=null;save();go(0)}")}</div>
 <label>Workout name<input maxlength=60 value="${esc(w.name)}" oninput="state.work.name=this.value;save()"></label><p>Enter the values shown and tap ✓ for each completed set.</p>
 ${w.items
   .map(
     (
       x,
       i,
     ) => `<section><div class=row>${btn(esc(moves[x.id][0]), "preview(" + x.id + ")", "link")}${btn(icon("trash-2"), "removeItem(" + i + ")", "icon")}</div><p>Equipment · ${needed([x.id])}</p>
 <div class=set><small>Set</small><small>${fields(x.id, w.unit)[0]}</small><small>${fields(x.id, w.unit)[1]}</small></div>
 ${x.sets.map((s, j) => `<div class=set>${j + 1}${["reps", "weight"].map((k) => (k === "weight" && !fields(x.id, w.unit)[1] ? "<span></span>" : `<input aria-label="${fields(x.id, w.unit)[k === "reps" ? 0 : 1]}" type=number min=0 step="any" inputmode="decimal" value="${s[k]}" oninput="edit(${i},${j},'${k}',this)">`)).join("")}${btn("✓", `check(${i},${j})`, s.done ? "done" : "")}</div>`).join("")}
 ${btn("+ Add set", `state.work.items[${i}].sets.push(makeItem(0).sets[0]);save();render()`, "full")}</section>`,
   )
   .join("")}
 ${btn("+ Add exercise", "go(1)", "full")}${btn("Save as routine", "schedule()", "full")}${btn("Finish workout", "finish()", "full lime")}`;
}
function removeItem(i) {
  if (confirm("Remove exercise and its sets?")) {
    state.work.items.splice(i, 1);
    save();
    render();
  }
}
function edit(i, j, k, input) {
  let s = state.work.items[i].sets[j];
  s[k] = input.value;
  s.done = false;
  input.parentNode.lastElementChild.className = "";
  save();
}
function check(i, j) {
  let s = state.work.items[i].sets[j];
  const [first, second] = fields(state.work.items[i].id, state.work.unit);
  if (
    !(
      s.reps > 0 &&
      (first !== "Reps" || Number.isInteger(+s.reps)) &&
      s.weight >= 0 &&
      (!["km", "Steps", "Floors"].includes(second) || s.weight > 0)
    )
  )
    return alert(
      "Check your " + first.toLowerCase() + " and any additional values.",
    );
  s.done = !s.done;
  state.until =
    s.done && parseInt(state.rest)
      ? Date.now() + parseInt(state.rest) * 1000
      : 0;
  save();
  render();
}
function finish() {
  let w = state.work,
    items = w.items
      .map((x) => ({ ...x, sets: x.sets.filter((s) => s.done) }))
      .filter((x) => x.sets.length);
  if (!items.length) return alert("Check at least one completed set first.");
  if (
    w.items.some((x) => x.sets.some((s) => !s.done)) &&
    !confirm("Save only checked sets?")
  )
    return;
  state.logs.unshift({
    ...w,
    name: w.name.trim() || "Workout",
    items,
    time: Date.now(),
  });
  state.work = null;
  save();
  go(4);
}
function schedule() {
  if (atLimit("plans")) return;
  let d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  popup(
    "Repeat workout",
    `<label>Name<input id=name maxlength=60 value="${esc(state.work.name)}"></label><label>Repeat${select("freq", ["Daily", "Weekly", "Monthly"], "Weekly")}</label><label>First session<input id=date type=date value="${d.toISOString().slice(0, 10)}"></label><p>Repeats on the same weekday or day of the month. Shorter months use their last day.</p>${btn("Save routine", "savePlan()", "full lime")}`,
  );
}
function savePlan() {
  if (atLimit("plans")) return;
  let name = $("#name").value.trim(),
    date = $("#date").value,
    id = Date.now();
  if (!name || !date) return alert("Enter a name and date.");
  state.plans.push({
    name,
    date,
    id,
    freq: $("#freq").value,
    ids: state.work.items.map((x) => x.id),
  });
  state.work.plan = id;
  save();
  modal.close();
  go(3);
}
function routines() {
  return (
    "<div class=row><h1>Routines</h1>" +
    btn(
      "+ Create from workout",
      state.work?.items.length ? "schedule()" : "go(2)",
      "black",
    ) +
    "</div><p>Build a workout and choose Save as routine to repeat its exercise list.</p>" +
    state.plans
      .map(
        (p, i) =>
          `<section><h2>${esc(p.name)}</h2><p>${p.freq} from ${p.date} ${due(p, new Date()) ? "· Scheduled today" : ""}</p><p>${p.ids.map((id) => esc(moves[id][0])).join(" · ")}</p><div class=pair>${btn("Start workout", "startPlan(" + i + ")", "lime")}${btn("Delete", `if(confirm('Delete routine?')){state.plans.splice(${i},1);save();render()}`)}</div></section>`,
      )
      .join("")
  );
}
function historyView() {
  return (
    "<h1>History</h1>" +
    progressPanel() +
    insights() +
    (state.logs.length
      ? state.logs
          .map(
            (l) =>
              `<section><details><summary>${esc(l.name)} · ${new Date(l.time).toLocaleString()}</summary>${l.items.map((x) => `<p><b>${esc(moves[x.id][0])}</b><br>${x.sets.map((s) => s.reps + " " + fields(x.id, l.unit)[0].toLowerCase() + (s.weight ? " · " + s.weight + " " + fields(x.id, l.unit)[1] : "")).join(" · ")}</p>`).join("")}</details></section>`,
          )
          .join("")
      : "<section>Finish a workout to see your sets here.</section>")
  );
}
function go(i) {
  tab = i;
  render();
  scrollTo(0, 0);
}
function render() {
  document.documentElement.classList.toggle("dark", state.theme === "Dark");
  if (!state.work || !parseInt(state.rest)) state.until = 0;
  tick();
  $("nav").innerHTML = tabs
    .map((t, i) =>
      btn(icon(icons[i]) + t, "go(" + i + ")", i == tab ? "active" : ""),
    )
    .join("");

  main.innerHTML = [home, library, workout, routines, historyView][tab]();
  if (tab == 1) filter();
  paint();
}
const timer = document.createElement("aside");
timer.id = "timer";
document.body.append(timer);
function tick() {
  if (!state.until) {
    timer.hidden = true;
    return;
  }
  timer.hidden = false;
  const left = Math.max(0, Math.ceil((state.until - Date.now()) / 1000));
  const label = left
    ? "Rest · " +
      Math.floor(left / 60) +
      ":" +
      String(left % 60).padStart(2, "0")
    : "Rest complete";
  if (!timer.firstChild)
    timer.innerHTML =
      '<b role="timer"></b>' + btn("Dismiss", "state.until=0;save();tick()");
  timer.firstChild.textContent = label;
}
setInterval(tick, 500);
let chartId;
function progressPanel() {
  const ids = [...new Set(state.logs.flatMap((l) => l.items.map((x) => x.id)))];
  if (!ids.length)
    return "<section><h2>Exercise progress</h2><p>Log an exercise in two sessions to see how your weight and reps change.</p></section>";
  if (!ids.includes(chartId)) chartId = ids[0];
  const points = [];
  for (const l of [...state.logs].reverse()) {
    const sets = l.items.filter((x) => x.id === chartId).flatMap((x) => x.sets);
    if (!sets.length) continue;
    const factor =
      !fields(chartId, l.unit)[1].includes(l.unit) || l.unit === state.unit
        ? 1
        : l.unit === "lb"
          ? 0.45359237
          : 1 / 0.45359237;
    points.push({
      date: new Date(l.time).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      weight: Math.max(...sets.map((s) => Number(s.weight) * factor)),
      reps: Math.max(...sets.map((s) => Number(s.reps))),
    });
  }
  const recent = points.slice(-10);
  function graph(key, title) {
    const vals = recent.map((p) => p[key]),
      max = Math.max(1, ...vals);
    const xy = vals.map((v, i) => [
      24 + (i * 312) / Math.max(1, vals.length - 1),
      110 - (v / max) * 76,
    ]);
    const fmt = (v) => Number(v.toFixed(2));
    const diff = fmt(vals.at(-1) - vals[0]);
    return `<div class="plot"><h3>${title}</h3><p>${vals.length === 1 ? "First session" : (diff > 0 ? "+" : "") + diff + " since " + recent[0].date}</p>
  <svg viewBox="0 0 360 142" role="img" aria-label="${title}: ${vals.map(fmt).join(", ")}">
  <path d="M24 110H336 M24 72H336 M24 34H336" stroke="currentColor" opacity=".15"/>
  <polyline points="${xy.join(" ")}" fill="none" stroke="#80ad38" stroke-width="3"/>
  ${xy.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4" fill="#80ad38"/><text x="${x}" y="${y - 10}">${fmt(vals[i])}</text>`).join("")}
  <text x="24" y="134">${recent[0].date}</text><text x="336" y="134">${vals.length > 1 ? recent.at(-1).date : ""}</text></svg></div>`;
  }
  return `<section><h2>Exercise progress</h2><label>Exercise<select onchange="chartId=Number(this.value);render()">${ids.map((i) => `<option value="${i}" ${i === chartId ? "selected" : ""}>${esc(moves[i][0])}</option>`).join("")}</select></label>
 <p>Last ${recent.length} sessions · Best values per session, possibly from different sets. Blank weights count as zero.</p>
 <div class="graphs">${recent.some((p) => p.weight) ? graph("weight", "Highest " + fields(chartId, state.unit)[1]) : ""}${graph("reps", "Most " + fields(chartId, state.unit)[0].toLowerCase() + " in one set")}</div></section>`;
}
render();
if (!state.goal) {
  modal.oncancel = (e) => {
    if (!state.goal) e.preventDefault();
  };
  personal();
  modal.querySelector("button").remove();
}
refreshAccount();
