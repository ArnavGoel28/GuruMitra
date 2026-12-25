const icon = (name) => `<svg class="icon" viewBox="0 0 256 256" aria-hidden="true">${ICONS[name]}</svg>`;
const button = (text, cls = "", { name = "", act = "" } = {}) =>
  `<button type="button" class="btn ${cls}" ${act ? `data-act="${act}"` : ""}>${name ? icon(name) : ""}${text}</button>`;

const THEME_ICONS = icon("moon").replace("icon", "icon to-dark") + icon("sun").replace("icon", "icon to-light");
const LOGO = `<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="9" fill="#ffc61a"/><path d="M6 14.500L16 8l10 6.500M9 14v10h14V14" fill="none" stroke="#22304f" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/><path d="M14 24v-5h4v5" fill="#22304f"/></svg>`;
const NAV = {
  You: [["home", "Home", "house"], ["assistant", "Assistant", "chat-circle-dots"], ["library", "Library", "folder"]],
  Prepare: [["lessons", "Lesson Plans", "book-open"], ["worksheets", "Worksheets", "note-pencil"], ["boards", "Board Layouts", "chalkboard-simple"], ["simplify", "Simplify Text", "text-aa"]],
  Classroom: [["mark", "Mark Work", "check-circle"], ["scan", "Scan a Board", "scan"], ["timetable", "Timetable", "calendar-dots"]],
  Care: [["wellbeing", "Wellbeing", "heart"]],
};

const STOPS = [
  { time: "9:00", name: "Classes 3 and 5", topic: "Maths, fractions" },
  { time: "10:00", name: "Class 5", topic: "Science, water cycle", now: true },
  { time: "11:00", name: "Class 3", topic: "Hindi, no plan yet", todo: true },
  { time: "12:00", name: "Lunch", topic: "40 minutes" },
  { time: "13:00", name: "Class 5", topic: "History, the Mauryas" },
];
const PICKS = [
  ["note-pencil", "Worksheet", "Fractions, 10 questions", "Print"],
  ["check-circle", "Marking", "Class 5 fractions, 18 of 26 marked", "Continue"],
  ["scan", "Scan", "Staff room board, Tuesday", "Turn into notes"],
];
const QUESTIONS = [
  ["Add 1/4 and 2/4. Write your answer in its simplest form.", "1 mark"],
  ["Which of these equals 1/2 + 1/3?", "1 mark", ["2/5", "5/6", "1/6", "3/5"]],
  ["Ravi walks 2/5 km to school and 3/10 km to the library. How far does he walk in all?", "2 marks"],
  ["Find the missing number: 3/8 + ? = 7/8", "1 mark"],
  ["Meena used 1/3 of a ribbon for a gift and 1/6 for a card. What fraction is left?", "3 marks"],
];
const WEEK = {
  "9:00": ["Maths|Mr Rao", "Maths|Mr Rao", "Hindi|Mrs Gupta", "Maths|Mr Rao", "Science|Mr Rao"],
  "10:00": ["Science|Mr Rao", "English|Ms Singh", "Maths|Mr Rao", "English|Ms Singh", "Hindi|Mrs Gupta"],
  "11:00": ["English|Ms Singh", "Science|Mr Rao", "Art|Mrs Gupta", "History|Ms Singh", "Maths|Mr Rao"],
  "12:00": null,
  "13:00": ["History|Ms Singh", "History|Ms Singh", "Science|Mr Rao", "English|Ms Singh", "Art|Mrs Gupta"],
};

const composer = `<form class="composer"><textarea aria-label="Your message" placeholder="Ask about a lesson, a class or a topic"></textarea>
  <div><button type="button" class="round" aria-label="Attach a photo">${icon("plus")}</button><button type="button" class="round" aria-label="Speak">${icon("microphone")}</button><button type="button" class="round send" aria-label="Send" data-go="chat">${icon("arrow-up")}</button></div></form>
  <p class="muted small center">Check facts before you teach them. The assistant can make mistakes.</p>`;

const VIEWS = {
  home: () => `<div class="stage">
    <section class="route" aria-label="Today">
      <div class="route-scene">${ART.yard()}<div class="route-hello"><h1>Good morning, Asha</h1><p>3 of 4 lessons are ready.</p></div><div class="road"></div>${ART.bus().replace("<svg", `<svg style="--stop:${STOPS.findIndex((s) => s.now)}"`)}</div>
      <ol class="stops">${STOPS.map((s) => `<li><time>${s.time}${s.now ? "<em>Now</em>" : ""}</time><b>${s.name}</b><span class="${s.todo ? "todo" : ""}">${s.topic}</span></li>`).join("")}</ol>
    </section>
    <section class="next">${ART.question()}<div><h2>Class 3 Hindi has no plan yet</h2><p>It starts at 11:00 in Room 101.</p></div>${button("Plan This Lesson", "large", { act: "soon" })}</section>
    <section><div class="section-head"><h3>Pick up where you left off</h3><a href="#library">Open library</a></div>
      <div class="three">${PICKS.map(([i, kind, title, go]) => `<a class="card pick" href="#worksheets"><small>${icon(i)}${kind}</small><b>${title}</b><span>${go}${icon("arrow-right")}</span></a>`).join("")}</div></section></div>`,

  worksheets: (making) => `<div class="stage"><div class="page-head"><div><h1>Worksheets</h1><p class="muted">Questions and an answer key you can edit before printing.</p></div></div>
    <div class="split"><form class="card form"><label>Topic<input id="topic" value="Adding fractions"></label>
      <div class="pair"><label>Class<select id="class"><option>Class 5</option><option>Class 3</option></select></label><label>Questions<input id="count" value="5" inputmode="numeric"></label></div>
      <label>Language<select id="language"><option>English</option><option>हिन्दी</option></select></label>
      <fieldset><legend>Difficulty</legend><div class="segments">${["Easy", "Mixed", "Hard"].map((d) => `<button type="button" aria-pressed="${d === "Mixed"}">${d}</button>`).join("")}</div></fieldset>
      ${button("Make Worksheet", "large wide", { act: "make" })}</form>
      ${making ? `<section class="card sheet making" role="status">${ART.lesson()}<h2>Writing your questions</h2><p class="muted">Checking every answer before you see it.</p></section>`
        : `<article class="card sheet"><div class="sheet-bar"><span class="saved">${icon("check")}Saved to library</span><div class="actions">${button("Edit", "ghost", { name: "pencil-simple" })}${button("Answer Key", "ghost", { name: "eye" })}${button("Print", "soft", { name: "printer" })}</div></div>
          <h2>Adding fractions</h2><p class="muted">Class 5 Maths, 8 marks</p><p class="blanks">Name <i></i> Roll no. <i></i></p>
          <ol class="questions">${QUESTIONS.map(([q, m, options]) => `<li><p>${q}</p>${options ? `<ul>${options.map((o) => `<li>${o}</li>`).join("")}</ul>` : ""}<span>${m}</span></li>`).join("")}</ol></article>`}</div></div>`,

  making: () => VIEWS.worksheets(true),

  assistant: () => `<div class="stage chat"><section class="hello">${ART.welcome()}<h1>What are you teaching next?</h1></section>${composer}
    <div class="starters">${[["book-open", "Plan one lesson for Classes 3 and 5 together"], ["note-pencil", "Make a worksheet from my last lesson"], ["text-aa", "Explain photosynthesis to a ten-year-old"]].map(([i, t]) => `<button type="button" data-go="chat">${icon(i)}${t}</button>`).join("")}</div></div>`,

  chat: () => `<div class="stage chat"><div class="thread"><p class="you">I have Class 3 and Class 5 together tomorrow. Plan fractions for both and make a worksheet for Class 5.</p>
    <div class="reply"><p class="saved">${icon("check")}Checked your library and made 2 drafts</p><p>Both classes can start together by folding paper into equal parts. After ten minutes, Class 3 keeps folding and naming parts while you teach Class 5 to add fractions.</p><p>I reused the paper-folding activity from your lesson on 12 December.</p>
      <div class="files"><a class="card" href="#lessons">${icon("book-open")}<span><b>Fractions, Classes 3 and 5</b><small>Lesson plan, 45 minutes</small></span></a><a class="card" href="#worksheets">${icon("note-pencil")}<span><b>Adding fractions</b><small>Worksheet, 5 questions</small></span></a></div>
      <div class="confirm"><span>An older plan, "Fractions intro", covers the same topic. Delete it?</span>${button("Delete Old Plan", "outline", { act: "soon" })}${button("Keep", "ghost", { act: "soon" })}</div></div></div>${composer}</div>`,

  timetable: () => `<div class="stage"><div class="page-head"><h1>Timetable</h1><div class="actions">${button("Edit Rules", "outline", { name: "sliders-horizontal", act: "soon" })}${button("Print", "soft", { name: "printer", act: "soon" })}</div></div>
    <section class="verdict">${ART.bell()}<div><h2>No clashes</h2><p>2 classes, 3 teachers and 3 rooms fit within their hours.</p></div></section>
    <div class="segments tabs">${["Class 5B", "Class 4A", "By Teacher", "By Room"].map((t, i) => `<button type="button" aria-pressed="${!i}">${t}</button>`).join("")}</div>
    <div class="card week" tabindex="0" role="region" aria-label="Class 5B week"><table><thead><tr><th scope="col">Time</th>${["Mon", "Tue", "Wed", "Thu", "Fri"].map((d) => `<th scope="col">${d}</th>`).join("")}</tr></thead>
      <tbody>${Object.entries(WEEK).map(([time, row]) => `<tr><th scope="row">${time}</th>${row ? row.map((c) => c.split("|")).map(([s, t]) => `<td><b>${s}</b><span>${t}</span></td>`).join("") : '<td colspan="5" class="lunch">Lunch</td>'}</tr>`).join("")}</tbody></table></div></div>`,
};

const landing = () => `<div class="landing"><nav><a class="logo" href="#landing">${LOGO}GuruMitra</a><button class="round" data-act="theme" aria-label="Switch theme">${THEME_ICONS}</button><a class="btn" href="#home">Sign In</a></nav>
  <div class="pitch"><h1>Be ready before the bell rings</h1><p>Plan lessons, make worksheets and mark homework for every class you teach.</p><a class="btn large" href="#home">Start Teaching</a></div>${ART.arrival()}</div>`;

const shell = (view) => {
  const current = { chat: "assistant", making: "worksheets" }[view] ?? view;
  return `<header class="top-bar"><button class="round" data-act="menu" aria-label="Main menu">${icon("list")}</button><a class="logo" href="#landing">${LOGO}GuruMitra</a>
    <a class="ask" href="#assistant">${icon("magnifying-glass")}Ask GuruMitra<kbd>Ctrl K</kbd></a>
    <div class="end"><a class="round narrow-only" href="#assistant" aria-label="Ask GuruMitra">${icon("magnifying-glass")}</a><button class="round" data-act="theme" aria-label="Switch theme">${THEME_ICONS}</button><button class="avatar" aria-label="Account">A</button></div></header>
    <nav class="drawer" aria-label="Tools">${Object.entries(NAV).map(([group, items]) => `<p>${group}</p>${items.map(([id, name, i]) => `<a href="#${id}" ${id === current ? 'aria-current="page"' : ""}>${icon(id === current ? `${i}-fill` : i)}${name}</a>`).join("")}`).join("")}</nav>
    <div class="scrim" data-act="menu"></div><main>${VIEWS[view]()}</main>`;
};

const app = document.getElementById("app");
let timer;

function toast(text) {
  document.querySelector(".toast")?.remove();
  document.body.insertAdjacentHTML("beforeend", `<div class="toast" role="status">${text}</div>`);
  setTimeout(() => document.querySelector(".toast")?.remove(), 2400);
}

function render() {
  const view = location.hash.slice(1) || "landing";
  clearTimeout(timer);
  document.body.classList.remove("menu-open");
  if (view !== "landing" && !VIEWS[view]) {
    toast("This screen isn't in the mockup yet");
    history.replaceState(null, "", "#home");
    return render();
  }
  app.innerHTML = view === "landing" ? landing() : shell(view);
  scrollTo(0, 0);
  if (view === "making") timer = setTimeout(() => { location.hash = "worksheets"; }, 7000);
}

document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-act], [data-go], .segments button");
  if (!target) return;
  const { act, go } = target.dataset;
  if (go) location.hash = go;
  else if (act === "theme") document.documentElement.dataset.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  else if (act === "menu") document.body.classList.toggle("menu-open");
  else if (act === "soon") toast("This button isn't working in the mockup yet");
  else if (act === "make") location.hash = "making";
  else if (target.parentElement.matches(".segments")) {
    for (const b of target.parentElement.children) b.setAttribute("aria-pressed", b === target);
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") document.body.classList.remove("menu-open");
  if (event.ctrlKey && event.key === "k") { event.preventDefault(); location.hash = "assistant"; }
});
addEventListener("hashchange", render);
render();
