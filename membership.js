let member = null;
const hasPlus = () =>
  Boolean(member?.active && Date.parse(member.plus_until) > Date.now());
async function accountRequest(action, extra = {}) {
  const response = await fetch("/api/account", {
    method: "POST",
    cache: "no-store",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...extra }),
  });
  if (!response.headers.get("content-type")?.includes("application/json"))
    throw Error("Connect to the internet to use your account.");
  const result = await response.json();
  if (!response.ok) throw Error(result.error || "Try again later.");
  if (result.guest && action !== "status") {
    member = null;
    throw Error("Please sign in again.");
  }
  return result;
}
async function refreshAccount() {
  try {
    const result = await accountRequest("status");
    member = result.email ? result : null;
    if (tab === 4 && !modal.open) render();
  } catch {}
}
function membership(reason = "") {
  const plus = hasPlus();
  const expiry = plus
    ? new Date(member.plus_until).toLocaleDateString("en-GB")
    : "";
  popup(
    "Account & plans",
    `
 ${reason ? "<p>" + esc(reason) + "</p>" : ""}
 <div class="memberBlock">
 <small>${member ? esc(member.email) : "Guest · this device"}</small>
 <h2>FORM ${plus ? "Plus" : "Free"}</h2>
 <p>${plus ? "Trial ends " + expiry + " · No charge" : "Unlimited workouts and exercise videos"}</p>
 <p>${state.custom.length}${plus ? "" : " / 5"} custom exercises · ${state.plans.length}${plus ? "" : " / 4"} routines</p>
 </div>
 ${!member ? btn("Sign in or create account", "loginForm()", "full black") : ""}
 <p>Signing in keeps local workouts on this browser. Signing out leaves them accessible on this device.</p>
 <div class="offer"><h2>FORM Plus</h2>
 <p>Unlimited custom exercises and routines, a personalised planner, advanced statistics and manual cloud backup.</p>
 <div class="pair"><div>£3.99<small>per month</small></div><div>£29.99<small>per year · save 37%</small></div></div>
 <p>Proposed pricing · Payments are off.</p>
 ${plus ? "" : member?.trial_started ? "<p>Your trial has ended. Your saved items remain usable.</p>" : btn(member ? "Start 14-day free trial" : "Sign in to try Plus", member ? "memberAction('trial',this)" : "loginForm()", "lime full") + "<p>No card required. The trial ends automatically.</p>"}</div>
 ${
   member
     ? `<h3>Cloud backup</h3><p>${member.updated_at ? "Last saved " + new Date(member.updated_at).toLocaleString() : "No backup yet."} Completed workouts, routines and custom exercises only. Backups are manual.</p>
 ${plus ? btn("Back up now", "memberAction('backup',this)", "full") : ""}
 ${member.updated_at ? btn("Restore backup", "memberAction('restore',this)", "full") + btn("Delete cloud backup", "memberAction('remove',this)", "full link") : ""}
 ${btn("Sign out", "memberAction('logout',this)", "full")}`
     : ""
 }
 <p role="status" id="accountMessage"></p>`,
  );
}
function loginForm(email = "") {
  popup(
    email ? "Check your inbox" : "Sign in to FORM",
    `<p>${email ? "Enter the six-digit code sent to " + esc(email) : "Use your email to sign in or create an account. Neon Auth sends a one-time code. You can also keep using FORM as a guest."}</p>
 <form id="loginForm">${email ? '<label>Verification code<input required id="code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}"></label>' : '<label>Email address<input id="email" type="email" autocomplete="email" required></label>'}
 <button class="lime full">${email ? "Verify code" : "Email me a code"}</button></form>
 <p id="accountMessage" role="status"></p>
 ${btn(email ? "Use another email or resend" : "Back to plans", email ? "loginForm()" : "membership()", "full link")}`,
  );
  $("#loginForm").onsubmit = async (e) => {
    e.preventDefault();
    const b = e.submitter;
    b.disabled = true;
    const msg = $("#accountMessage");
    msg.textContent = "Please wait…";
    try {
      if (!email) {
        const address = $("#email").value.trim();
        await accountRequest("send", { email: address });
        if (msg.isConnected && modal.open) loginForm(address);
      } else {
        await accountRequest("verify", { email, code: $("#code").value });
        await refreshAccount();
        if (!member)
          throw Error("Please reopen your account to check sign-in.");
        if (msg.isConnected && modal.open) membership();
      }
    } catch (error) {
      msg.textContent = error.message;
      b.disabled = false;
    }
  };
}
async function memberAction(action, b) {
  const extra = { version: member.version || 0 };
  const msg = $("#accountMessage");
  if (action === "backup") {
    if (
      !confirm(
        "Upload this browser’s completed workouts, routines and custom exercises to " +
          member.email +
          "? This replaces any previous backup.",
      )
    )
      return;
    extra.data = { logs: state.logs, plans: state.plans, custom: state.custom };
  }
  if (
    action === "remove" &&
    !confirm(
      "Delete this cloud backup? Local workouts will stay on this device.",
    )
  )
    return;
  if (action === "restore") {
    if (state.work?.items.length)
      return alert("Finish or discard your active session before restoring.");
    if (
      !confirm(
        "Replace this device’s history, routines and custom exercises with your backup? Local changes since that backup will be lost.",
      )
    )
      return;
  }
  b.disabled = true;
  msg.textContent = "Please wait…";
  try {
    const result = await accountRequest(action, extra);
    if (action === "restore") {
      if (!result.data) throw Error("Backup unavailable.");
      localStorage.formTracker = JSON.stringify({ ...state, ...result.data });
      location.reload();
      return;
    }
    member = action === "logout" ? null : result;
    render();
    if (msg.isConnected && modal.open)
      membership(
        {
          backup: "Backup saved.",
          remove: "Backup removed.",
          logout: "Signed out.",
          trial: "Your free trial is active.",
        }[action],
      );
  } catch (error) {
    msg.textContent = error.message;
    b.disabled = false;
  }
}
function atLimit(type) {
  if (hasPlus()) return false;
  const routines = type === "plans",
    limit = routines ? 4 : 5;
  if (state[type].length < limit) return false;
  membership(
    "Your free plan includes " +
      limit +
      (routines ? " routines" : " custom exercises") +
      ". You can still use everything you saved.",
  );
  return true;
}
function insights() {
  if (!hasPlus())
    return (
      "<section><h2>Training insights</h2><p>Compare your last four weeks and see which muscles you trained most.</p>" +
      btn("Explore FORM Plus", "membership()", "full") +
      "</section>"
    );
  const cutoff = Date.now() - 28 * 86400000;
  const recent = state.logs.filter((l) => l.time >= cutoff),
    previous = state.logs.filter(
      (l) => l.time < cutoff && l.time >= cutoff - 28 * 86400000,
    );
  let sets = 0;
  const counts = new Map();
  for (const log of recent)
    for (const item of log.items) {
      sets += item.sets.length;
      const group = moves[item.id][1];
      counts.set(group, (counts.get(group) || 0) + item.sets.length);
    }
  return `<section><h2>Training insights</h2><p>Last 28 days · FORM Plus</p><div class=pair><h2>${recent.length}<small>Workouts</small></h2><h2>${sets}<small>Completed sets</small></h2></div><p>Previous 28 days · ${previous.length} workouts</p>
 ${[...counts]
   .sort((a, b) => b[1] - a[1])
   .slice(0, 5)
   .map(
     ([name, count]) =>
       `<small>${esc(name)} · ${count} sets</small><progress max="${sets}" value="${count}"></progress>`,
   )
   .join("")}</section>`;
}

// Recommend exercises by similarity to previously completed sessions.
function planner() {
  if (!hasPlus())
    return membership("The personalised planner is included with Plus.");
  popup(
    "Workout planner",
    `<p>${esc(state.goal)} · ${esc(state.gear)}</p>
 <p>Uses your last 12 sessions on this device. Choose a focus and review the suggested movements before starting.</p>
 <label>Focus${select("focusArea", ["Full body", "Upper body", "Lower body", "Core"], "Full body", "recommend()")}</label>
 <label>Session length (approx.)${select("lengthChoice", ["15 minutes", "25 minutes", "40 minutes"], "25 minutes", "recommend()")}</label>
 <div id="suggestions"></div>`,
  );
  recommend();
}
function recommend() {
  const recent = state.logs.slice(0, 12);
  const features = (id) =>
    new Set([moves[id][1], ...moves[id][5], ...requirements[id]]);
  const similar = (a, b) =>
    [...a].filter((x) => b.has(x)).length / new Set([...a, ...b]).size;
  const examples = recent.flatMap((l, k) =>
    l.items.map((x) => ({ id: x.id, f: features(x.id), weight: 1 / (k + 1) })),
  );
  const area = $("#focusArea").value;
  const target = [3, 5, 7][$("#lengthChoice").selectedIndex];
  const extras = [
    "Side Plank",
    "Reverse Lunge",
    "Kneeling Push Up",
    "Wall Sit",
    "Single Leg Glute Bridge",
    "Incline Push Ups",
    "Lateral Lunge",
    "Reverse Crunch",
    "Plank Pushup",
    "Bicycle Crunch",
    "Dumbbell Step Up",
    "Bent Over Row (Band)",
    "Bent Over Row (Dumbbell)",
    "Band Pullaparts",
    "Bench Press (Dumbbell)",
    "Bicep Curl (Dumbbell)",
    "Squat (Dumbbell)",
  ];
  const options = [
    ...new Set([...pool(), ...extras.map((n) => byName.get(n))]),
  ].filter((i) => i !== undefined && available(i));
  const groups = {
    Core: ["abdominals", "lower back"],
    "Upper body": [
      "chest",
      "triceps",
      "biceps",
      "lats",
      "shoulders",
      "upper back",
    ],
    "Lower body": ["glutes", "quadriceps", "hamstrings", "calves"],
  };
  const scores = new Map(
    options.map((i, index) => {
      const f = features(i);
      const nearest = examples
        .map((e) => e.weight * similar(f, e.f))
        .sort((a, b) => b - a)
        .slice(0, 3);
      const score =
        nearest.reduce((a, b) => a + b, 0) / 3 +
        (groups[area]?.includes(moves[i][1]) ? 3 : 0) +
        (index < 4 ? 0.65 : 0);
      return [i, score];
    }),
  );
  const ids = [];
  while (ids.length < target && options.length) {
    const score = (i) =>
      scores.get(i) -
      ids.filter((j) => moves[j][1] === moves[i][1]).length * 0.85;
    options.sort((i, j) => score(j) - score(i));
    ids.push(options.shift());
  }
  $("#suggestions").innerHTML =
    `<ol>${ids.map((i) => "<li>" + esc(moves[i][0]) + "</li>").join("")}</ol><p>Equipment · ${needed(ids)}</p><button id="usePlan" class="full lime">Start workout</button>`;
  $("#usePlan").onclick = () => {
    modal.close();
    start(area + " · " + state.goal, ids);
  };
}
