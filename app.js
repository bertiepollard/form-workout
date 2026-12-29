const $ = (s) => document.querySelector(s),
  modal = $("dialog"),
  main = $("main");
const state = JSON.parse(localStorage.formTracker || "null") || {
  plans: [],
  logs: [],
  goal: "",
  gear: "Gym",
  unit: "kg",
  count: 4,
};
const save = () => (localStorage.formTracker = JSON.stringify(state));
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
let tab = 0,
  query = "",
  muscle = "All muscles";
moves[2][0] = "Bent-Over Dumbbell Row";
moves[8][0] = "Glute Bridge";
moves[3][0] = "Push-Up";
for (const m of moves) if (m[2] == "body only") m[2] = "Bodyweight";
function art(i, j = 0) {
  if (i < 15 || i > 17)
    return `<img src="moves/${i}-${j}.jpg" alt="${moves[i][0]} position ${j + 1}">`;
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
    "Your training goals",
    `<p>Choose your focus for suggested workouts. Your profile and logs stay in this browser.</p>
 <label>Goal${select("goal", goals, state.goal)}</label>
 <label>Training location${select("gear", ["Gym", "Home · bodyweight", "Home · dumbbells"], state.gear)}</label>
 <label>Exercises per session${select("count", [3, 4, 5, 6], state.count)}</label>
 <label>Weight unit for new workouts${select("unit", ["kg", "lb"], state.unit)}</label>
 ${btn("Save preferences", "prefs()", "full lime")}${btn(icon("sparkles") + " Prepare ChatGPT prompt", "promptPlan()", "full")}`,
  );
}
function prefs() {
  for (let k of ["goal", "gear", "count", "unit"]) state[k] = $("#" + k).value;
  save();
  modal.close();
  render();
}
function promptPlan() {
  prefs();
  const s = `Suggest a beginner-friendly ${state.goal.toLowerCase()} session for a teen at ${state.gear}. Choose ${state.count} exercises from this list: ${pool()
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
function pool() {
  let ids =
    state.gear == "Gym"
      ? [30, 0, 32, 4, 5, 8, 33, 34, 1, 3, 2, 6]
      : state.gear.includes("dumbbells")
        ? [6, 2, 24, 4, 5, 7, 8, 3]
        : [1, 3, 8, 4, 9, 12, 26, 27];
  if (state.goal == "Mobility") return [18, 19, 21, 22, 23, 20];
  if (state.goal == "Endurance") return [15, 16, 14, 17, 1, 9];
  return state.goal == "Strength"
    ? ids
    : [ids[0], ids[1], 4, 8, 15, 18, ...ids].filter(
        (v, i, a) => a.indexOf(v) == i,
      );
}
function suggestion() {
  let ids = pool(),
    offset =
      state.logs.filter((x) => x.goal === state.goal).length % ids.length;
  return [...ids, ...ids].slice(offset, offset + Number(state.count));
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
 <div class=grid><article class=hero><div class=tag>${w ? "In progress" : routine ? "Scheduled today" : "Suggested workout"}</div><h2>${esc(title)}</h2><p>${ids.length} exercises · ${w ? "Active session" : routine ? routine.freq : state.gear}</p>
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
 <div class="row heading"><h2>Exercise library</h2>${btn("View all " + icon("arrow-right"), "go(1)", "link")}</div>${cards([0, 1, 2])}`;
}
function cards(ids) {
  return (
    "<div class=cards>" +
    ids
      .map((i) =>
        btn(
          art(i, 1) +
            "<span class=plus>" +
            icon("plus") +
            "</span>" +
            moves[i][0] +
            "<small>" +
            moves[i][1] +
            " · " +
            moves[i][2] +
            "</small>",
          "preview(" + i + ")",
          "tile",
        ),
      )
      .join("") +
    "</div>"
  );
}
function preview(i) {
  let [name, m, e, steps] = moves[i];
  popup(
    name,
    `<p>${m} · ${e}</p><div class=pair>${art(i)}${art(i, 1)}</div>${btn("+ Add to workout", "add(" + i + ")", "lime full")}<ol>${steps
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
        (muscle == "All muscles" || moves[i][1] == muscle) &&
        moves[i].slice(0, 3).some((v) => norm(v).includes(norm(query))),
    );
  $("#results").innerHTML = ids.length
    ? cards(ids)
    : "<p>No matches. Try another muscle or search term.</p>";
  paint();
}
function library() {
  return `<div class=row><h1>Exercises</h1>${btn("Workout (" + (state.work?.items.length || 0) + ")", "go(2)", "black")}</div><div class=pair><input type=search placeholder="Search exercises" aria-label="Search exercises" value="${esc(query)}" oninput="query=this.value;filter()">${select("muscle", ["All muscles", ...new Set(moves.map((x) => x[1]).sort())], muscle, "muscle=this.value;filter()")}</div><div id=results></div>`;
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
      "</section>"
    );
  return `<div class=row><h1>Workout</h1>${btn("Discard", "if(confirm('Discard your workout?')){state.work=null;save();go(0)}")}</div>
 <label>Workout name<input maxlength=60 value="${esc(w.name)}" oninput="state.work.name=this.value;save()"></label><p>Enter reps and tap ✓ for each completed set. Weight is optional.</p>
 ${w.items
   .map(
     (
       x,
       i,
     ) => `<section><div class=row>${btn(moves[x.id][0], "preview(" + x.id + ")", "link")}${btn(icon("trash-2"), "removeItem(" + i + ")", "icon")}</div>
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
  $("nav").innerHTML = tabs
    .map((t, i) =>
      btn(icon(icons[i]) + t, "go(" + i + ")", i == tab ? "active" : ""),
    )
    .join("");
  $("#profile").innerHTML =
    icon("sliders-horizontal") + (state.goal || "Preferences");
  main.innerHTML = [home, library, workout, routines, historyView][tab]();
  if (tab == 1) filter();
  paint();
}
render();
if (!state.goal) {
  modal.oncancel = (e) => {
    if (!state.goal) e.preventDefault();
  };
  personal();
  modal.querySelector("button").remove();
}
