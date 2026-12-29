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
  `<select id="${id}" onchange="${action}">${opts.map((o) => `<option ${o == v ? "selected" : ""}>${o}</option>`).join("")}</select>`;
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
function art(i, j = 0) {
  // Match the photo order to the corresponding diagram positions.
  if ([0, 31, 75, 109, 160, 224, 260, 274, 319].includes(i)) j = 1 - j;
  if (i < 15 || i > 17)
    return `<img loading="lazy" src="moves/${i}-${j}.jpg" alt="${moves[i][0]} position ${j + 1}">`;
  const poses = [
    [
      "M25 19L12 37M25 19L38 37M25 37L21 60M25 37L29 60",
      "M25 19L6 4M25 19L44 4M25 37L9 59M25 37L41 59",
    ],
    ["M25 19L14 26L21 36M25 19L35 29L45 17M25 37L25 60M25 37L41 35L41 50"],
    ["M25 19L14 26L21 36M25 19L35 29L45 17M25 37L25 60M25 37L20 51L7 39"],
  ];
  return `<svg viewBox="0 0 50 65" style="max-height:140px" aria-label="${moves[i][0]}"><g transform="${j && i != 15 ? "translate(50 0) scale(-1 1)" : ""}" stroke="#243b32" stroke-width="5" stroke-linecap="round" fill="none"><circle cx="25" cy="8" r="4"/><path d="${poses[i - 15][j] || poses[i - 15][0]}"/><path stroke="#89b937" stroke-width="10" d="M25 19V36"/></g></svg>`;
}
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
function pool() {
  const base = [1, 3, 8, 4, 9, 12, 26, 27];
  if (state.goal === "Mobility")
    return [18, 19, 21, 22, 23, 20, 104, 107, 214, 106, 211].filter(available);
  if (state.goal === "Endurance") return [15, 16, 14, 17, 1, 9];
  const candidates = [
    0, 6, 51, 168, 70, 13, 85, 311, 120, 32, 2, 117, 139, 5, 7, 10, 24, 121, 63,
    141, 320, 62, 226, 72, 106, 211, 279, 342, 240, 157, 31,
  ];
  const ids =
    state.gear === "Gym"
      ? [30, 0, 32, 4, 5, 8, 33, 34, 1, 3, 2, 6]
      : [...candidates.filter(available), ...base];
  return state.goal === "Strength"
    ? ids
    : [...new Set([ids[0], ids[1], 4, 8, 15, 18, ...ids])];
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
 <div class="row heading"><h2>Exercise library</h2>${btn("View all " + icon("arrow-right"), "go(1)", "link")}</div>${cards(state.gear === "Gym" ? [0, 1, 2] : suggestion().slice(0, 3))}`;
}
function cards(ids) {
  return (
    "<div class=cards>" +
    ids
      .map((i) =>
        btn(
          (figure(i, 1) || art(i, 1)) +
            "<span class=plus>" +
            icon("plus") +
            "</span>" +
            moves[i][0] +
            "<small>" +
            moves[i][1] +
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
  return `<div class="muscleSummary"><p><b>Dominant muscles</b>${list(mainMuscles)}</p>${helpers.length ? `<p><b>Helping muscles</b>${list(helpers)}</p>` : ""}</div>`;
}
function preview(i, phase = 0, photo = false) {
  const diagram = figure(i, phase);
  const visual = (!photo && diagram) || art(i, phase);
  const controls = [0, 1]
    .map((n) =>
      btn(
        "Position " + (n + 1),
        "preview(" + i + "," + n + "," + photo + ")",
        phase === n ? "active" : "",
      ),
    )
    .join("");
  const toggle = diagram
    ? btn(
        photo ? "Diagram" : "Photo",
        "preview(" + i + "," + phase + "," + !photo + ")",
      )
    : "";

  let [name, m, e, steps] = moves[i];
  popup(
    name,
    `<p><b>Equipment</b> · ${needed([i])}</p><div class="demo ${photo || !diagram ? "photo" : ""}">${visual}</div><div class=steps>${controls}${toggle}</div>${muscleSummary(i)}${btn("+ Add to workout", "add(" + i + ")", "lime full")}<ol>${steps
      .filter((s) => !s.includes("calories"))
      .map((s) => "<li>" + esc(s) + "</li>")
      .join("")}</ol>`,
  );
}
function filter() {
  const norm = (s) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .replace(/s$/, "");
  let ids = moves
    .map((_, i) => i)
    .filter(
      (i) =>
        (equipment === "All equipment" ||
          (equipment === "My setup"
            ? available(i)
            : equipment === "No equipment"
              ? !requirements[i].length
              : requirements[i].includes(equipment))) &&
        (muscle == "All muscles" || moves[i][1] == muscle) &&
        [...moves[i].slice(0, 3), ...requirements[i]].some((v) =>
          norm(v).includes(norm(query)),
        ),
    );
  $("#results").innerHTML = ids.length
    ? "<p>" + ids.length + " exercises</p>" + cards(ids)
    : "<p>No matches. Try another muscle or search term.</p>";
  paint();
}
function library() {
  return `<div class=row><h1>Exercises</h1>${btn("Workout (" + (state.work?.items.length || 0) + ")", "go(2)", "black")}</div><div class=pair><input type=search placeholder="Search exercises" aria-label="Search exercises" value="${esc(query)}" oninput="query=this.value;filter()">${select("muscle", ["All muscles", ...new Set(moves.map((x) => x[1]).sort())], muscle, "muscle=this.value;filter()")}</div><label>Equipment${select("equipment", ["All equipment", "My setup", "No equipment", ...new Set(requirements.flat().sort())], equipment, "equipment=this.value;filter()")}</label><div id=results></div>`;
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
      btn("Get a prompt to copy into ChatGPT", "promptPlan()", "full link") +
      "</section>"
    );
  return `<div class=row><h1>Workout</h1>${btn("Discard", "if(confirm('Discard your workout?')){state.work=null;save();go(0)}")}</div>
 <label>Workout name<input maxlength=60 value="${esc(w.name)}" oninput="state.work.name=this.value;save()"></label><p>Enter reps and tap ✓ for each completed set. Weight is optional.</p>
 ${w.items
   .map(
     (
       x,
       i,
     ) => `<section><div class=row>${btn(moves[x.id][0], "preview(" + x.id + ")", "link")}${btn(icon("trash-2"), "removeItem(" + i + ")", "icon")}</div><p>Equipment · ${needed([x.id])}</p>
 <div class=set><small>Set</small><small>Reps</small><small>${w.unit}</small></div>
 ${x.sets.map((s, j) => `<div class=set>${j + 1}${["reps", "weight"].map((k) => `<input aria-label="${k}" type=number min=0 step="${k == "reps" ? 1 : "any"}" inputmode="${k == "reps" ? "numeric" : "decimal"}" value="${s[k]}" oninput="edit(${i},${j},'${k}',this)">`).join("")}${btn("✓", `check(${i},${j})`, s.done ? "done" : "")}</div>`).join("")}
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
  if (!(s.reps > 0 && Number.isInteger(+s.reps) && s.weight >= 0))
    return alert("Enter a positive whole rep count and a nonnegative weight.");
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
  let d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  popup(
    "Repeat workout",
    `<label>Name<input id=name maxlength=60 value="${esc(state.work.name)}"></label><label>Repeat${select("freq", ["Daily", "Weekly", "Monthly"], "Weekly")}</label><label>First session<input id=date type=date value="${d.toISOString().slice(0, 10)}"></label><p>Repeats on the same weekday or day of the month. Shorter months use their last day.</p>${btn("Save routine", "savePlan()", "full lime")}`,
  );
}
function savePlan() {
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
          `<section><h2>${esc(p.name)}</h2><p>${p.freq} from ${p.date} ${due(p, new Date()) ? "· Scheduled today" : ""}</p><p>${p.ids.map((id) => moves[id][0]).join(" · ")}</p><div class=pair>${btn("Start workout", "startPlan(" + i + ")", "lime")}${btn("Delete", `if(confirm('Delete routine?')){state.plans.splice(${i},1);save();render()}`)}</div></section>`,
      )
      .join("")
  );
}
function historyView() {
  return (
    "<h1>History</h1>" +
    progressPanel() +
    (state.logs.length
      ? state.logs
          .map(
            (l) =>
              `<section><details><summary>${esc(l.name)} · ${new Date(l.time).toLocaleString()}</summary>${l.items.map((x) => `<p><b>${moves[x.id][0]}</b><br>${x.sets.map((s) => s.reps + " reps" + (s.weight ? " × " + s.weight + " " + l.unit : "")).join(" · ")}</p>`).join("")}</details></section>`,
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
    return "<section><h2>Strength progress</h2><p>Log an exercise in two sessions to see how your weight and reps change.</p></section>";
  if (!ids.includes(chartId)) chartId = ids[0];
  const points = [];
  for (const l of [...state.logs].reverse()) {
    const sets = l.items.filter((x) => x.id === chartId).flatMap((x) => x.sets);
    if (!sets.length) continue;
    const factor =
      l.unit === state.unit ? 1 : l.unit === "lb" ? 0.45359237 : 1 / 0.45359237;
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
  return `<section><h2>Strength progress</h2><label>Exercise<select onchange="chartId=Number(this.value);render()">${ids.map((i) => `<option value="${i}" ${i === chartId ? "selected" : ""}>${esc(moves[i][0])}</option>`).join("")}</select></label>
 <p>Last ${recent.length} sessions · Best values per session, possibly from different sets. Blank weights count as zero.</p>
 <div class="graphs">${recent.some((p) => p.weight) ? graph("weight", "Heaviest set (" + state.unit + ")") : ""}${graph("reps", "Most reps in one set")}</div></section>`;
}
render();
if (!state.goal) {
  modal.oncancel = (e) => {
    if (!state.goal) e.preventDefault();
  };
  personal();
  modal.querySelector("button").remove();
}
