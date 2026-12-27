/* Research, part 3 concept figures: one box and four labels, how a page gets labeled, review the
   suggestions, tool vs agent, and one box per element. All of them draw real boxes from
   assets/data/research3/usa_gov.json over a capture of USA.gov (fetched relative to the page).
   Markup lives in pages/research3.html; styles in css/figures.css. Load with defer after
   js/figures/core.js. */
(() => {
  if (!window.Figures) return;
  const { reduced, el, onceInView, live } = window.Figures;

  const figs = ["cf-labels", "cf-steps", "cf-review", "cf-two", "cf-onebox"].map(id => document.getElementById(id));
  if (!figs.some(Boolean)) return;

  // The image is the page cropped to x 320–1600; boxes are in full-page pixels
  const IMG = "../assets/images/cases/research3/usa_page.jpg";
  const X0 = 320, W = 1280, H = 3348;
  const AXES = ["Form", "Function", "Component", "Section"];
  const COLORS = {
    Text: "#60E7FF", Heading: "#FFF260", Link: "#60FFA2", Button: "#FD93E2", Illustration: "#FFB37A",
    "Text input": "#60C2FF", Dropdown: "#60C2FF",
    Header: "#60C2FF", Footer: "#D9D1CA", "Column 0": "#60FFA2", "Column 1": "#FFF260",
    "Column 2": "#60E7FF", "Column 3": "#FD93E2", "Column 4": "#FFB37A",
  };
  const NONE = "#D9D1CA";
  const pct = v => Math.round(v * 100) + "%";

  // A window onto the page, `h` page pixels tall
  function makePage(stage, h) {
    const page = el("div", "r3-page", `aspect-ratio:${W}/${h};`);
    const img = el("img");
    img.src = IMG;
    img.alt = "";
    img.width = W;
    img.height = H;
    page.append(img);
    const view = el("div", "r3-view"); // scrolls on phones
    view.append(page);
    stage.append(view);
    const clear = () => page.querySelectorAll(".r3-box").forEach(b => b.remove());
    // Boxes reaching past the crop are cut at its edge
    function add([x, y, w, bh], cls = "", tag = "div") {
      const l = Math.max(x, X0), r = Math.min(x + w, X0 + W);
      if (y >= h || r <= l) return null;
      const b = el(tag, "r3-box " + cls, `left:${(l - X0) / W * 100}%;top:${y / h * 100}%;width:${(r - l) / W * 100}%;height:${Math.min(bh, h - y) / h * 100}%;`);
      if (tag === "button") b.type = "button";
      page.append(b);
      return b;
    }
    // On phones, bring a box into the visible part of the page (without moving the document)
    const reach = b => {
      if (b && view.scrollHeight > view.clientHeight + 4) view.scrollTo({ top: b.offsetTop - view.clientHeight * .4, behavior: reduced() ? "auto" : "smooth" });
    };
    return { page, add, clear, reach };
  }

  // A close-up of one box, so small elements stay readable on phones
  function makeLoupe() {
    const loupe = el("div", "r3-loupe");
    loupe.setAttribute("aria-hidden", "true");
    const mark = el("i");
    loupe.append(mark);
    let now = null;
    function draw() {
      const w = loupe.clientWidth, h = loupe.clientHeight;
      if (!now || !w) return;
      const x = Math.max(now[0], X0), bw = Math.min(now[0] + now[2], X0 + W) - x;
      const z = Math.min(1.5, w * .86 / bw, h * .8 / now[3]);
      const left = (w - bw * z) / 2, top = (h - now[3] * z) / 2;
      loupe.style.backgroundImage = `url("${IMG}")`;
      loupe.style.backgroundSize = `${W * z}px auto`;
      loupe.style.backgroundPosition = `${left - (x - X0) * z}px ${top - now[1] * z}px`;
      Object.assign(mark.style, { left: left + "px", top: top + "px", width: bw * z + "px", height: now[3] * z + "px" });
    }
    new ResizeObserver(draw).observe(loupe);
    return { node: loupe, show(b) { now = b; draw(); } };
  }

  const press = (buttons, on) => buttons.forEach(b => b.setAttribute("aria-pressed", String(b === on)));

  /* ================= Fig 02 · One box, four labels ================= */
  function labels(fig, D) {
    const h = 1360;
    const stage = fig.querySelector(".r3-stage");
    const { add } = makePage(stage, h);
    const panel = el("div", "r3-panel");
    const loupe = makeLoupe();
    const name = el("p", "r3-name");
    const list = el("dl", "r3-labels");
    panel.append(loupe.node, name, list);
    panel.setAttribute("aria-live", "polite");
    stage.append(panel);

    const ASK = ["What does it look like?", "What does it do?", "What is it part of?", "Where on the page is it?"];
    const items = D.labeled.filter(r => r[2] < h && r[2] + r[4] <= h + 40);
    let on = null;
    function pick(r, b) {
      if (on) on.setAttribute("aria-pressed", "false");
      on = b;
      b.setAttribute("aria-pressed", "true");
      loupe.show(r.slice(1, 5));
      name.textContent = r[0];
      list.replaceChildren(...AXES.map((a, i) => {
        const row = el("div");
        row.append(el("dt", null, null, a), el("dd", null, null, r[5 + i]), el("small", null, null, ASK[i]));
        return row;
      }));
    }
    // Biggest first, so small boxes stay on top and clickable
    const made = [...items].sort((a, b) => b[3] * b[4] - a[3] * a[4]).map(r => {
      const b = add(r.slice(1, 5), "is-pick", "button");
      b.setAttribute("aria-label", r[0]);
      b.setAttribute("aria-pressed", "false");
      b.addEventListener("click", () => pick(r, b));
      return [r, b];
    });
    pick(...(made.find(([r]) => r[0] === "Find benefits") || made[0]));
  }

  /* ================= Fig 03 · How a page gets labeled ================= */
  function steps(fig, D) {
    const h = 1700;
    const stage = fig.querySelector(".r3-stage");
    const { page, add, clear } = makePage(stage, h);
    const panel = el("div", "r3-panel");
    panel.setAttribute("aria-live", "polite");
    stage.append(panel);
    const buttons = [...fig.querySelectorAll("[data-step]")];

    const count = i => D.suggest.reduce((m, r) => m.set(r[i] || "No suggestion", (m.get(r[i] || "No suggestion") || 0) + 1), new Map());
    const legend = entries => {
      const ul = el("ul", "r3-legend");
      entries.forEach(([k, n]) => {
        const li = el("li");
        li.append(el("i", null, `background:${COLORS[k] || NONE};`), el("span", null, null, k), el("b", null, null, n));
        ul.append(li);
      });
      return ul;
    };
    const STEPS = [
      { big: "1", unit: "page captured", text: "A real browser opens the page, scrolls it to the end and saves two things: one full screenshot, and a map of every visible element with its exact position." },
      { big: D.suggest.length, unit: "elements found", text: "The map has far more pieces than a person would point at. Wrappers, duplicates and hidden parts are dropped until there is one box per element." },
      { big: D.suggest.filter(r => r[5]).length, unit: `of ${D.suggest.length} elements got a Function`, text: "Each box gets its labels from clues in the code: a heading tag, a link, a search form. No clue means no label, and no guess.", legend: () => legend([...count(5)].sort((a, b) => b[1] - a[1])) },
      { big: D.sections.length, unit: "template sections found", text: "The boxes are read as rows and columns, which gives the template from Part 1. Every element takes the section it sits in.", legend: () => legend([...D.sections.reduce((m, r) => m.set(r[4], (m.get(r[4]) || 0) + 1), new Map())].sort((a, b) => a[0].localeCompare(b[0]))) },
    ];

    let first = true;
    function set(i) {
      clear();
      const boxes = i === 0 ? [] : i === 3 ? D.sections : D.suggest;
      boxes.forEach((r, k) => {
        const b = add(r, i === 1 ? "is-dash" : i === 2 ? "is-fill" : "is-section");
        if (!b) return;
        const key = i === 3 ? r[4] : r[5];
        b.style.setProperty("--c", COLORS[key] || NONE);
        if (i === 3) b.append(el("span", null, null, key));
        if (!reduced() && !first) {
          b.style.setProperty("--dl", Math.round(r[1] / h * 500) + "ms");
          b.classList.add("pop");
        }
      });
      page.classList.toggle("is-muted", i > 1);
      const s = STEPS[i];
      const big = el("p", "r3-big");
      big.append(el("strong", null, null, s.big), el("span", null, null, s.unit));
      panel.replaceChildren(big, el("p", null, null, s.text));
      if (s.legend) panel.append(s.legend());
      press(buttons, buttons[i]);
      first = false;
    }
    buttons.forEach((b, i) => b.addEventListener("click", () => set(i)));
    set(1);
  }

  /* ================= Fig 04 · Review the suggestions ================= */
  function review(fig, D) {
    const h = 1360;
    const stage = fig.querySelector(".r3-stage");
    const { add, clear, reach } = makePage(stage, h);
    const panel = el("div", "r3-panel");
    panel.tabIndex = -1;
    panel.setAttribute("role", "group");
    panel.setAttribute("aria-label", "Review one suggestion");
    stage.append(panel);

    // As in the tool: a box is as sure as its least sure label, and a missing label counts as 0
    const least = q => Math.min(...q.c.map(v => v == null ? 0 : v));
    const queue = [...D.review].sort((a, b) => least(a) - least(b));
    const verdict = q => !q.r ? "reject" : q.r.every((v, i) => v === q.l[i]) ? "accept" : "fix";
    const WORD = { accept: "accepted", fix: "fixed", reject: "rejected" };
    let at, answers, boxes, waiting;

    const loupe = makeLoupe();
    const head = el("p", "r3-count");
    const list = el("dl", "r3-labels is-tight");
    const row = el("div", "r3-actions");
    const say = el("p", "r3-say");
    say.setAttribute("aria-live", "polite");
    const button = (text, key, fn) => {
      const b = el("button", "cf-btn", null, text);
      b.type = "button";
      if (key) b.append(" ", el("kbd", null, null, key));
      b.addEventListener("click", fn);
      return b;
    };
    const ACTS = [["Accept", "Enter", "accept"], ["Needs a fix", "F", "fix"], ["Reject", "⌫", "reject"]];

    function show() {
      const q = queue[at];
      waiting = false;
      boxes.forEach((b, i) => b.classList.toggle("is-now", i === at));
      reach(boxes[at]);
      head.textContent = `Suggestion ${at + 1} of ${queue.length}`;
      loupe.show(q.b);
      list.replaceChildren(...AXES.map((a, i) => {
        const r = el("div");
        r.append(el("dt", null, null, a), el("dd", q.l[i] ? null : "is-missing", null, q.l[i] || "missing"),
          el("small", null, null, q.c[i] == null ? "" : pct(q.c[i]) + " sure"));
        return r;
      }));
      row.replaceChildren(...ACTS.map(([t, k, v]) => button(t, k, () => answer(v))));
      say.textContent = "What would you do with this one?";
      panel.replaceChildren(head, loupe.node, list, row, say);
    }

    function answer(v) {
      const q = queue[at], mine = verdict(q);
      answers.push(v === mine);
      waiting = true;
      boxes[at].classList.remove("is-now");
      boxes[at].classList.add(mine === "reject" ? "is-out" : "is-done");
      const why = mine === "fix"
        ? AXES.flatMap((a, i) => q.r[i] === q.l[i] ? [] : [`${a} is ${q.r[i]}`]).join(", ") + "."
        : mine === "reject" ? "It's a small decoration, not an element anyone would point at." : "Every label was right.";
      say.replaceChildren(el("b", null, null, v === mine ? "Same as my review. " : `I ${WORD[mine]} this one. `), why);
      const last = at === queue.length - 1;
      row.replaceChildren(button(last ? "See the result" : "Next", "Enter", next));
      panel.focus({ preventScroll: true });
    }

    function next() {
      at++;
      if (at < queue.length) { show(); panel.focus({ preventScroll: true }); return; }
      waiting = false;
      const same = answers.filter(Boolean).length;
      const n = k => queue.filter(q => verdict(q) === k).length;
      const big = el("p", "r3-big");
      big.append(el("strong", null, null, `${same}/${queue.length}`), el("span", null, null, "same as my review"));
      row.replaceChildren(button("Start again", null, start));
      panel.replaceChildren(big, el("p", null, null, `I accepted ${n("accept")}, fixed ${n("fix")} and rejected ${n("reject")}. These ten were picked to show the hard cases, so they need more fixes than usual. That's what “least sure first” is for: the mistakes come up while you're still paying attention.`), row);
      panel.focus({ preventScroll: true });
    }

    function start() {
      clear();
      at = 0;
      answers = [];
      boxes = queue.map(q => add(q.b, "is-dash"));
      show();
    }

    // Keys work once the figure has the focus. Tab stays the browser's own.
    panel.addEventListener("keydown", e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.key === "Enter" && e.target instanceof HTMLButtonElement) return;
      const act = { Enter: "accept", f: "fix", F: "fix", Backspace: "reject" }[e.key];
      if (!act || at >= queue.length) return;
      if (waiting && e.key !== "Enter") return;
      e.preventDefault();
      if (waiting) next(); else answer(act);
    });
    start();
  }

  /* ================= Fig 05 · Two labelers, one page ================= */
  function two(fig, D) {
    const h = 1700;
    const stage = fig.querySelector(".r3-stage");
    const { page, add, clear } = makePage(stage, h);
    const panel = el("div", "r3-panel");
    panel.setAttribute("aria-live", "polite");
    stage.append(panel);
    const buttons = [...fig.querySelectorAll("[data-who]")];
    const differ = D.pairs.filter(p => p[3].some((v, i) => v !== p[4][i]));
    const loupe = makeLoupe();

    const intro = (n, unit, text) => {
      const big = el("p", "r3-big");
      big.append(el("strong", null, null, n), el("span", null, null, unit));
      return [big, el("p", null, null, text)];
    };

    function compare(p, b) {
      page.querySelectorAll(".is-pick").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      loupe.show(p[1]);
      const t = el("table", "r3-table");
      const head = el("tr");
      ["", "Tool", "Agent", "My call"].forEach(v => { const c = el("th", null, null, v); c.scope = "col"; head.append(c); });
      t.append(head);
      AXES.slice(0, 3).forEach((a, i) => {
        const tr = el("tr", p[3][i] !== p[4][i] ? "is-diff" : null);
        const th = el("th", null, null, a);
        th.scope = "row";
        tr.append(th, el("td", null, null, p[3][i] || "—"), el("td", null, null, p[4][i]), el("td", null, null, p[5][i]));
        t.append(tr);
      });
      panel.replaceChildren(loupe.node, el("p", "r3-name", null, p[0]), t,
        el("p", "r3-say", null, `${differ.length} of ${D.pairs.length} shared elements have at least one label that differs. Click another box.`));
    }

    function set(who) {
      clear();
      page.classList.toggle("is-muted", who !== "both");
      if (who === "both") {
        const made = differ.filter(p => p[1][1] < h - 20).sort((a, b) => b[1][2] * b[1][3] - a[1][2] * a[1][3]).map(p => {
          const b = add(p[1], "is-pick", "button");
          b.setAttribute("aria-label", p[0]);
          b.addEventListener("click", () => compare(p, b));
          return [p, b];
        });
        compare(...(made.find(([p]) => p[0] === "Find benefits") || made[0]));
      } else {
        const tool = who === "tool";
        const rows = tool
          ? D.suggest.map(r => [r, r[5]])
          : [...D.pairs.map(p => [p[2], p[4][1]]), ...D.agentOnly.map(r => [r.slice(1, 5), r[6]])];
        rows.forEach(([r, f]) => { const b = add(r, "is-fill"); if (b) b.style.setProperty("--c", COLORS[f] || NONE); });
        panel.replaceChildren(...(tool
          ? intro(rows.length, "boxes from the tool", "It reads the page's code. Positions are exact and it takes a fraction of a second, but it can't see. Grey boxes have no Function, because the code gave no clue.")
          : intro(rows.length, "boxes from the agent", "It only looks at the screenshot, the way a person would. It's slower and it misses an element now and then, but it knows a button when it sees one.")));
      }
      press(buttons, buttons.find(b => b.dataset.who === who));
    }
    buttons.forEach(b => b.addEventListener("click", () => set(b.dataset.who)));
    set("both");
  }

  /* ================= Fig 07 · One box per element ================= */
  function onebox(fig, D) {
    const h = 980;
    const stage = fig.querySelector(".r3-stage");
    const { page, add, clear } = makePage(stage, h);
    const buttons = [...fig.querySelectorAll("[data-when]")];
    const note = fig.querySelector(".cf-note");
    function set(when) {
      clear();
      (when === "before" ? D.before : D.suggest).forEach(r => add(r, when === "before" ? "is-thin is-before" : "is-thin"));
      page.setAttribute("role", "img");
      page.setAttribute("aria-label", when === "before" ? "Boxes before the fix: many elements have two or three boxes inside each other." : "Boxes after the fix: one box per element.");
      note.textContent = when === "before"
        ? `Before: ${D.before.length} boxes on the whole page. A button had one box for the button and another for its text.`
        : `After: ${D.suggest.length} boxes on the whole page. My reviewed version of this page has ${D.labeled.length}.`;
      press(buttons, buttons.find(b => b.dataset.when === when));
    }
    let touched = false;
    buttons.forEach(b => b.addEventListener("click", () => { touched = true; set(b.dataset.when); }));
    set("before");
    if (reduced()) return;
    onceInView(fig, () => setTimeout(() => { if (!touched) set("after"); }, 1600), .5);
  }

  /* ---------- Load once, then start every figure ---------- */
  const run = [labels, steps, review, two, onebox];
  fetch("../assets/data/research3/usa_gov.json")
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(D => figs.forEach((fig, i) => { if (fig) { live(fig); run[i](fig, D); } }))
    .catch(() => figs.forEach(fig => {
      const box = fig && fig.querySelector(".ifig-fallback");
      if (box) { fig.classList.remove("is-live"); box.append(el("p", "fig-error", null, "Interactive version unavailable: the page data didn't load.")); }
    }));
})();
