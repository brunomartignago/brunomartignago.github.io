/* Make Kit concept figures: first kit vs live source, build order, eight builds, resolve a component,
   follow a token, where the theme comes from, does this brief get Neutral, AI buttons in light and
   dark, a brief routed, and two documents opened. The AI button cells come from
   assets/data/makekit/ai_buttons.json (fetched relative to the page); every other value is the
   documented one, inline. Markup lives in pages/makekit.html; styles in css/figures.css.
   Load with defer after js/figures/core.js. */
(() => {
  if (!window.Figures) return;
  const { reduced, el, svg, onceInView, watchVisible, live } = window.Figures;

  const DATA = "../assets/data/makekit/";
  const cache = {};
  const load = name => (cache[name] ||= fetch(DATA + name).then(r => {
    if (!r.ok) throw new Error(r.status);
    return r.json();
  }));
  // Keep the fallback on screen and add a short note under it
  const fail = fig => {
    const box = fig.querySelector(".ifig-fallback");
    if (box && !box.querySelector(".fig-error")) box.append(el("p", "fig-error", null, "Interactive version unavailable: the kit data didn't load."));
  };
  /* ================= Fig 02 · First kit vs live source ================= */
  (() => {
    const fig = document.getElementById("cf-claims");
    if (!fig) return;
    const frame = fig.querySelector(".mk-c");
    const rows = [...fig.querySelectorAll(".mk-claim")];
    let timers = [];

    // Rows are fully visible without JS; "armed" hides each correction until its row is checked
    function run() {
      timers.forEach(clearTimeout);
      timers = [];
      rows.forEach(r => r.classList.remove("checked", "scanning"));
      if (reduced()) { frame.classList.remove("is-armed"); return; }
      frame.classList.add("is-armed");
      rows.forEach((r, i) => {
        timers.push(setTimeout(() => r.classList.add("scanning"), 200 + i * 800));
        timers.push(setTimeout(() => { r.classList.remove("scanning"); r.classList.add("checked"); }, 850 + i * 800));
      });
    }

    fig.querySelector("[data-c-run]").addEventListener("click", run);
    if (reduced()) return;
    frame.classList.add("is-armed");
    onceInView(fig, run, .4);
  })();
  /* ================= Fig 03 · Build order ================= */
  (() => {
    const fig = document.getElementById("cf-order");
    if (!fig || reduced()) return;
    // The chips are visible without JS; with motion they drop in once, build by build
    const grid = fig.querySelector(".mk-o-grid");
    [...grid.querySelectorAll(".kit")].forEach((k, i) => k.style.setProperty("--i", i));
    grid.classList.add("is-waiting");
    onceInView(grid, () => grid.classList.replace("is-waiting", "is-in"), .5);
  })();
  /* ================= Fig 04 · Eight builds ================= */
  (() => {
    const fig = document.getElementById("cf-builds");
    if (!fig) return;
    const stage = fig.querySelector(".mk-b-stage");
    const buttons = [...fig.querySelectorAll("[data-m]")];

    // From the study report, in Designer order D1–D4 (1 = the build did it)
    const MEASURES = {
      fieldset: { label: "Used real DDSFieldset + DDSLegend for the two option groups", red: [1, 1, 0, 1], full: [0, 1, 0, 0], c: "#60FFA2", note: "Reduced kit 3 of 4, full kit 1 of 4: the one kit difference that held up, in the unexpected direction." },
      tokens:   { label: "Invented a non-existent --dds-* token", red: [1, 1, 1, 1], full: [1, 1, 1, 1], c: "#FD93E2", note: "All 8 builds, both kits. Full guidance did not stop it. Closing the list of real tokens became a job for Version 3.0." },
      parts:    { label: "Guessed the undocumented modal and side-nav sub-parts", red: [1, 1, 1, 1], full: [1, 1, 1, 1], c: "#FFF260", note: "All 8 builds reached for the same sub-parts. They were the real pattern, just undocumented. Now they are." },
      tracker:  { label: "Hand-rolled a progress trail", red: [1, 1, 0, 1], full: [1, 1, 0, 1], c: "#60C2FF", note: "6 of 8 builds. DDSProgressTracker existed the whole time, it just wasn’t documented. Designer 3 used DDSProgressBar instead." },
    };
    // Which round each kit was in, per designer (Designer 4 ran the full kit first)
    const ROUND = { red: ["Build 1", "Build 1", "Build 1", "Build 2"], full: ["Build 2", "Build 2", "Build 2", "Build 1"] };
    const KITS = [["red", "Reduced kit"], ["full", "Full kit"]];
    const sum = a => a.reduce((x, y) => x + y, 0);

    const matrix = el("div", "mk-b-matrix");
    matrix.setAttribute("role", "img");
    const cols = {}, counts = {};
    KITS.forEach(([key, name]) => {
      const col = el("div", "mk-b-col");
      const head = el("h4");
      counts[key] = el("b");
      head.append(el("span", null, null, name), counts[key]);
      const dots = el("div", "mk-b-dots");
      cols[key] = [0, 1, 2, 3].map(i => {
        const d = el("div", "mk-b-dot", `--i:${i};`);
        d.append(`D${i + 1}`, el("small", null, null, ROUND[key][i]));
        dots.append(d);
        return d;
      });
      col.append(head, dots);
      matrix.append(col);
    });
    matrix.querySelectorAll("*").forEach(n => n.setAttribute("aria-hidden", "true"));
    const desc = el("p", "mk-b-desc");
    desc.setAttribute("aria-live", "polite");
    stage.append(matrix, desc);

    function set(key) {
      const m = MEASURES[key];
      stage.style.setProperty("--yes", m.c);
      KITS.forEach(([k]) => {
        counts[k].textContent = `${sum(m[k])}/4`;
        cols[k].forEach((d, i) => d.classList.toggle("yes", !!m[k][i]));
      });
      matrix.setAttribute("aria-label", `${m.label}: reduced kit ${sum(m.red)} of 4 builds, full kit ${sum(m.full)} of 4 builds.`);
      desc.replaceChildren(el("b", null, null, `${m.label}.`), ` ${m.note}`);
      buttons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.m === key)));
    }
    buttons.forEach(b => b.addEventListener("click", () => set(b.dataset.m)));
    set("fieldset");
    live(fig);
  })();
  /* ================= Fig 06 · Resolve a component ================= */
  (() => {
    const fig = document.getElementById("cf-axes");
    if (!fig) return;
    const stage = fig.querySelector(".mk-x-stage");
    const buttons = [...fig.querySelectorAll("[data-axis]")];
    const S = { theme: "light", variant: "default", color: "brand", state: "rest" };

    // Documented values (foundations/color.md, color-neutral.md, themes.md, variants/ai/tokens.md)
    const SURFACE = { light: "#FFFFFF", dark: "#141D28" };
    const FILL = {
      brand: {
        rest:  { tok: "--dds-color-background-brand-base-rest",  light: ["#0672CB", "blue/60"], dark: ["#1282D6", "blue/50"] },
        hover: { tok: "--dds-color-background-brand-base-hover", light: ["#0063B8", "blue/70"], dark: ["#0672CB", "blue/60"] },
      },
      neutral: {
        rest:  { tok: "--dds-color-background-neutral-base-rest",  light: ["#293B4D", "slate/60"], dark: ["#A4B8CD", "slate/30"] },
        hover: { tok: "--dds-color-background-neutral-base-hover", light: ["#1D2C3B", "slate/70"], dark: ["#839DB4", "slate/40"] },
      },
    };
    const ON_FILL = { light: "#FFFFFF", dark: "#000000" };          // --dds-color-text-neutral: inverts with the fill
    const RING = { light: ["#FFFFFF", "#00468B"], dark: ["#0A0E14", "#94DCF7"] };
    const INACTIVE = { light: { fill: "#E1E1E1", border: "#B6B6B6", text: "#B6B6B6" }, dark: { fill: "#0A0E14", border: "#E1E1E1", text: "#7E7E7E" } };
    const grad = (a, b, c) => `linear-gradient(240deg, ${a} 1%, ${b} 50%, ${c} 98%)`;
    const AI = {
      rest:  grad("#C61F68", "#561FC4", "#1282D6"),
      hover: grad("#DF347F", "#6D33E0", "#31A2E3"),
      paleFocus: grad("#F9DCE9", "#E6DCFA", "#A3D5FF"),
    };

    function ring(t) { return `0 0 0 2px ${RING[t][0]}, 0 0 0 5px ${RING[t][1]}`; }

    function panel(title, specimen, chain, note) {
      const p = el("div", "mk-x-panel");
      p.append(el("h4", null, null, title));
      const sw = el("div", "mk-x-surface");
      sw.style.backgroundColor = SURFACE[S.theme];
      sw.append(specimen);
      p.append(sw);
      if (note) {
        const n = el("p", "mk-x-note" + (note.warn ? " is-warn" : ""));
        n.append(el("b", null, null, note.k), " " + note.t);
        p.append(n);
      }
      const ol = el("ol", "mk-x-chain");
      chain.forEach(([k, v, hex, label]) => {
        const li = el("li");
        li.append(el("small", null, null, k));
        const b = el("code", null, null, v);
        li.append(b);
        if (hex) {
          const s = el("i", "mk-x-dot");
          s.style.background = hex;
          li.append(s, el("span", null, null, label || hex));
        }
        ol.append(li);
      });
      p.append(ol);
      return p;
    }

    function checkbox() {
      const t = S.theme, st = S.state;
      const box = el("span", "mk-x-cb");
      const lab = el("span", "mk-x-cb-l", null, "Email me updates");
      lab.style.color = t === "light" ? "#1D2C3B" : "#EBF1F6";
      let chain, note = null;
      if (st === "inactive") {
        const v = INACTIVE[t];
        box.style.backgroundColor = v.fill;
        box.style.borderColor = v.border;
        box.style.color = v.text;
        lab.style.color = v.text;
        chain = [["component", "checkbox token (set by DDSCheckbox)"], ["semantic", "--dds-color-border-inactive-base", v.border], ["note", "inactive tokens are shared by brand and neutral"]];
      } else {
        const f = FILL[S.color][st === "hover" ? "hover" : "rest"];
        box.style.backgroundColor = f[t][0];
        box.style.borderColor = f[t][0];
        box.style.color = ON_FILL[t];
        if (st === "focus") box.style.boxShadow = ring(t);
        chain = [["component", "checkbox token (set by DDSCheckbox)"], ["semantic", f.tok, f[t][0]], ["palette", "color/" + f[t][1]]];
        if (st === "focus") chain.push(["focus", "--dds-color-border-focus-ring2", RING[t][1]]);
      }
      box.textContent = "✓";
      const row = el("label", "mk-x-cbrow");
      row.append(box, lab);
      if (S.variant === "ai") note = { k: "No AI variant.", t: "Inside an AI area a checkbox keeps its default look, or moves outside the region." };
      else if (S.color === "neutral") note = { k: "Neutral option.", t: "BRAND tokens swap for NEUTRAL ones. Focus and inactive stay the same." };
      const code = S.color === "neutral" ? '<DDSCheckbox color="neutral" />' : "<DDSCheckbox />";
      return panel(code, row, chain, note);
    }

    function button() {
      const t = S.theme, st = S.state;
      const b = el("span", "mk-x-btn", null, S.variant === "ai" ? "Summarize" : "Save");
      let chain, note = null;
      if (S.variant === "ai") {
        if (st === "inactive") {
          b.style.background = "#E1E1E1";
          b.style.color = "#B6B6B6";
          chain = [["semantic", "--dds-ai-color-background-surface-inactive", "#E1E1E1"]];
          if (t === "dark") note = { k: "Open decision.", t: "The AI inactive surface doesn't darken yet. The kit records it with an interim rule.", warn: true };
        } else {
          const pale = st === "focus" && t === "dark";
          b.style.background = pale ? AI.paleFocus : st === "rest" ? AI.rest : AI.hover;
          b.style.color = "#FFFFFF";
          if (st === "focus") b.style.boxShadow = `0 0 0 2px ${RING[t][0]}, 0 0 0 5px #6D33E0`;
          chain = pale
            ? [["component", "AI button token (set by DDSButton)"], ["source", "color/background/AI-gradient/base-hover/color-1…3", AI.paleFocus, "legacy, pale in dark"], ["note", "the legacy gradient generation, banned in new code"]]
            : [["component", "AI button token (set by DDSButton)"], ["semantic", "--dds-ai-color-background-gradient-base-" + (st === "rest" ? "rest" : "hover") + "-color1…3", st === "rest" ? AI.rest : AI.hover, "same in both themes"], ["palette", "ai/color/berry · ai/color/purple · color/blue"]];
          if (pale) note = { k: "Defect in the source.", t: "In dark, this focus fill comes from a legacy token and turns pale. The ring stays visible.", warn: true };
          else if (S.color === "neutral") note = { k: "Not here.", t: "The Neutral option is never used inside AI areas. AI buttons keep their own colors." };
          else note = { k: "Theme-proof.", t: "The current gradient is the same in light and dark." };
        }
      } else {
        if (st === "inactive") {
          const v = INACTIVE[t];
          b.style.background = v.fill;
          b.style.color = v.text;
          b.style.borderColor = v.border;
          chain = [["semantic", "--dds-color-text-inactive", v.text], ["note", "inactive tokens are shared by every color"]];
        } else {
          const f = FILL.brand[st === "hover" ? "hover" : "rest"];
          b.style.background = f[t][0];
          b.style.color = ON_FILL[t];
          if (st === "focus") b.style.boxShadow = ring(t);
          chain = [["component", "button token (set by DDSButton)"], ["semantic", f.tok, f[t][0]], ["palette", "color/" + f[t][1]], ["text", "--dds-color-text-neutral", ON_FILL[t]]];
        }
        if (S.color === "neutral") note = { k: "No Neutral option.", t: 'color="neutral" on a button is the secondary role, a different thing. The primary action stays brand.' };
      }
      const code = S.variant === "ai" ? '<DDSButton variant="ai">' : '<DDSButton kind="filled" color="brand">';
      return panel(code, b, chain, note);
    }

    function render() {
      stage.replaceChildren(checkbox(), button());
      buttons.forEach(b => b.setAttribute("aria-pressed", String(S[b.dataset.axis] === b.dataset.v)));
    }
    buttons.forEach(b => b.addEventListener("click", () => { S[b.dataset.axis] = b.dataset.v; render(); }));
    render();
    live(fig);
  })();
  /* ================= Fig 07 · Follow a token ================= */
  (() => {
    const fig = document.getElementById("cf-tokens");
    if (!fig) return;
    const roles = fig.querySelector(".mk-t-roles");
    const stage = fig.querySelector(".mk-t-stage");

    const STATUS = {
      "verified": "The name comes from the system's own code syntax. Make uses it.",
      "derived-unverified": "Built by a documented rule that has matched every verified sample. Make uses it, and the kit flags it for confirmation.",
      "lookup-required": "No verified web name. Make must look it up and never derive one.",
      "missing-do-not-use": "The source has no web name. Make never invents one and uses the documented current equivalent.",
    };
    // From data/tokens-default.json and data/ai-tokens.json
    const ROLES = [
      { k: "Page surface", css: "--dds-color-background-surface-primary", st: "verified", l: ["#FFFFFF", "neutral/white"], d: ["#141D28", "slate/80"], note: "The page root and every themed section paint themselves with it." },
      { k: "Brand fill", css: "--dds-color-background-brand-base-rest", st: "verified", l: ["#0672CB", "blue/60"], d: ["#1282D6", "blue/50"], note: "Checked boxes, active tabs, primary buttons." },
      { k: "Neutral fill", css: "--dds-color-background-neutral-base-rest", st: "verified", l: ["#293B4D", "slate/60"], d: ["#A4B8CD", "slate/30"], note: "Bound wherever the brand version binds BRAND, on the components that have the option." },
      { k: "Focus ring", css: "--dds-color-border-focus-ring2", st: "verified", l: ["#00468B", "blue/80"], d: ["#94DCF7", "blue/20"], note: "The same for brand and neutral, so focus never changes meaning." },
      { k: "Inverse text (a trap)", css: "--dds-color-text-neutral", st: "verified", l: ["#FFFFFF", "neutral/white"], d: ["#000000", "neutral/black"], note: "Sounds like “Neutral text”, but it's text on a filled accent. It turns black in dark.", trap: true },
      { k: "AI text", css: "--dds-ai-color-text-primary", st: "verified", l: ["#222A44", "ai/slate/80"], d: ["#F0F2FA", "ai/slate/05"], note: "Inside an AI area, only --dds-ai-color-* tokens are allowed." },
      { k: "AI error fill", css: "--dds-ai-color-background-error-base-rest", st: "derived-unverified", l: ["#B73E3E", "ai/red/50"], d: ["#722727", "ai/red/70"], note: "Its name was built from the Figma path by the documented rule." },
      { k: "Pill radius", css: null, st: "lookup-required", figma: "border/radius/rounded", shape: true, note: "A size token used by the AI button. Its CSS name comes from the radius docs, never from the path." },
      { k: "Legacy AI gradient (a trap)", css: null, st: "missing-do-not-use", figma: "color/background/AI-gradient/base-rest/color-3", l: ["#1282D6", "color/blue/50"], d: ["#47ACFF", "color/ai-blue/20"], note: "The older gradient generation turns pale in dark. Banned in new code.", trap: true },
    ];
    let current = 0;
    const btns = ROLES.map((r, i) => {
      const b = el("button", "cf-btn", null, r.k);
      b.type = "button";
      b.addEventListener("click", () => show(i));
      roles.append(b);
      return b;
    });

    function sw(theme, v, shape) {
      const c = el("div", "mk-t-sw mk-t-sw--" + theme);
      const chip = el("i", shape ? "mk-t-chip is-shape" : "mk-t-chip");
      if (!shape) chip.style.background = v[0];
      c.append(el("small", null, null, theme === "light" ? "Light" : "Dark"), chip);
      c.append(el("b", null, null, shape ? "9999" : v[0]));
      c.append(el("span", null, null, shape ? "fully round" : v[1]));
      return c;
    }

    function show(i) {
      current = i;
      const r = ROLES[i];
      const card = el("div", "mk-t-card" + (r.trap ? " is-trap" : ""));
      const head = el("div", "mk-t-head");
      head.append(el("small", null, null, r.css ? "CSS variable" : "Figma path, no usable CSS name"));
      head.append(el("code", null, null, r.css || r.figma));
      card.append(head);
      const sws = el("div", "mk-t-sws");
      sws.append(sw("light", r.l, r.shape), sw("dark", r.d || r.l, r.shape));
      card.append(sws);
      const st = el("p", "mk-t-status mk-t-status--" + r.st);
      st.append(el("b", null, null, r.st), " " + STATUS[r.st]);
      card.append(st);
      card.append(el("p", "mk-t-note", null, r.note));
      stage.replaceChildren(card);
      btns.forEach((b, j) => b.setAttribute("aria-pressed", String(j === current)));
    }
    show(0);
    live(fig);
  })();
  /* ================= Fig 08 · Where the theme comes from ================= */
  (() => {
    const fig = document.getElementById("cf-scope");
    if (!fig) return;
    const stage = fig.querySelector(".mk-s-stage");
    const buttons = [...fig.querySelectorAll("[data-scope]")];
    const S = { os: "light", page: "", section: "", card: "" };

    // Nearest ancestor class wins; with none, the OS decides
    function resolve(chain) {
      for (const [who, v] of chain) if (v) return [v, who];
      return [S.os, "os"];
    }
    function reason(own, who, v) {
      if (who === "os") return "follows the OS";
      if (who === own) return `dds--${v}-mode here`;
      return `inherits from the ${who}`;
    }
    function area(cls, label, own, chain, kids) {
      const [v, who] = resolve(chain);
      const a = el("div", `mk-s-area ${cls} is-${v}`);
      const tag = el("p", "mk-s-tag");
      tag.append(el("b", null, null, label), ` ${v} · ${reason(own, who, v)}`);
      a.append(tag);
      if (kids) a.append(...kids);
      return a;
    }

    function render() {
      const pageChain = [["page", S.page]];
      const secChain = [["section", S.section], ["page", S.page]];
      const cardChain = [["card", S.card], ["section", S.section], ["page", S.page]];
      const cards = el("div", "mk-s-cards");
      cards.append(area("mk-s-card", "Card", "card", cardChain), area("mk-s-card", "Card", "none", secChain));
      const root = area("mk-s-page", "Page", "page", pageChain, [
        area("mk-s-head", "Header", "none", pageChain),
        area("mk-s-sec", "Main section", "section", secChain, [cards]),
      ]);
      const os = el("p", "mk-s-os");
      os.append(el("b", null, null, "OS: "), S.os === "dark" ? "dark mode on" : "light mode");
      stage.replaceChildren(os, root);
      buttons.forEach(b => b.setAttribute("aria-pressed", String(S[b.dataset.scope] === b.dataset.v)));
    }
    buttons.forEach(b => b.addEventListener("click", () => { S[b.dataset.scope] = b.dataset.v; render(); }));
    render();
    live(fig);
  })();
  /* ================= Fig 11 · Does this brief get Neutral? ================= */
  (() => {
    const fig = document.getElementById("cf-neutral");
    if (!fig) return;
    const bar = fig.querySelector(".mk-n-briefs");
    const stage = fig.querySelector(".mk-n-stage");

    // tabs / checks: which group gets Neutral; btn: how the button row renders
    const BRIEFS = [
      { q: "Use the neutral style for these filters", v: "Neutral", ok: true, theme: "light", checks: true,
        where: 'color="neutral" on every checkbox. A checkbox list has no wrapper prop, so each item carries it.',
        why: "The brief asks for neutral by name, on components that have the option." },
      { q: "Make it a bit more subtle", v: "Brand", ok: false, theme: "light",
        where: "Nothing changes. Make keeps brand and mentions that a Neutral option exists.",
        why: "“Subtle” isn't a request for neutral. An early router treated it as one; a test round caught it." },
      { q: "A dark settings page", v: "Brand, in dark", ok: false, theme: "dark",
        where: "dds--dark-mode on the page root, with the surface background. Every control stays brand.",
        why: "Dark doesn't imply Neutral. The axes never infer each other." },
      { q: "Neutral tabs for the settings sections", v: "Neutral", ok: true, theme: "light", tabs: true,
        where: 'color="neutral" once on DDSTabs. Never on each DDSTab.',
        why: "Tabs are a group with a wrapper, so the wrapper carries the color." },
      { q: "Make the buttons neutral", v: "No such option", ok: false, theme: "light",
        where: "The primary stays filled brand, the secondary stays outline neutral. Make says the option doesn't exist on buttons and offers to demote a primary to secondary.",
        why: "Only some components have the Neutral option. It's never faked with CSS." },
      { q: "Neutral controls next to the AI summary", v: "Neutral outside AI", ok: true, theme: "light", tabs: true, checks: true, ai: true,
        where: "Neutral on the tabs and checkboxes outside the AI card. The AI card keeps its own styling, and Make's answer says so.",
        why: "The Neutral option is never used inside an AI area." },
    ];
    const C = {
      light: { bg: "#FFFFFF", text: "#1D2C3B", brand: "#0672CB", neutral: "#293B4D", line: "#C5D4E3", on: "#FFFFFF" },
      dark:  { bg: "#141D28", text: "#EBF1F6", brand: "#1282D6", neutral: "#A4B8CD", line: "#40586D", on: "#000000" },
    };
    let current = 0;
    const btns = BRIEFS.map((b, i) => {
      const x = el("button", "cf-btn mk-n-q", null, `“${b.q}”`);
      x.type = "button";
      x.addEventListener("click", () => show(i));
      bar.append(x);
      return x;
    });

    function mock(b) {
      const c = C[b.theme];
      const m = el("div", "mk-n-mock");
      m.style.backgroundColor = c.bg;
      m.style.color = c.text;
      m.setAttribute("aria-hidden", "true");
      const tabs = el("div", "mk-n-tabs");
      tabs.style.borderColor = c.line;
      ["General", "Privacy", "Alerts"].forEach((t, i) => {
        const tab = el("span", i === 0 ? "is-on" : null, null, t);
        if (i === 0) tab.style.borderColor = b.tabs ? c.neutral : c.brand;
        tabs.append(tab);
      });
      const checks = el("div", "mk-n-checks");
      ["In stock", "On sale"].forEach(t => {
        const row = el("span", "mk-n-check");
        const box = el("i", null, null, "✓");
        box.style.background = b.checks ? c.neutral : c.brand;
        box.style.color = c.on;
        row.append(box, t);
        checks.append(row);
      });
      const btnRow = el("div", "mk-n-btns");
      const p = el("span", "mk-n-btn", null, "Save");
      p.style.background = c.brand;
      p.style.color = c.on;
      const s = el("span", "mk-n-btn is-outline", null, "Cancel");
      s.style.borderColor = c.text;
      btnRow.append(p, s);
      m.append(tabs, checks, btnRow);
      if (b.ai) {
        const ai = el("div", "mk-n-ai");
        ai.append(el("b", null, null, "✦ AI summary"), el("span", null, null, "Keeps its own AI styling"));
        m.append(ai);
      }
      return m;
    }

    function show(i) {
      current = i;
      const b = BRIEFS[i];
      const out = el("div", "mk-n-out");
      const verdict = el("p", "mk-n-verdict " + (b.ok ? "is-yes" : "is-no"));
      verdict.append(el("small", null, null, "Result"), el("b", null, null, b.v));
      const txt = el("div", "mk-n-txt");
      const w = el("p");
      w.append(el("b", null, null, "Where: "), b.where);
      const y = el("p");
      y.append(el("b", null, null, "Why: "), b.why);
      txt.append(verdict, w, y);
      out.append(txt, mock(b));
      stage.replaceChildren(out);
      btns.forEach((x, j) => x.setAttribute("aria-pressed", String(j === current)));
    }
    show(0);
    live(fig);
  })();
  /* ================= Fig 13 · AI buttons, light and dark ================= */
  (() => {
    const fig = document.getElementById("cf-aibtn");
    if (!fig) return;
    const stage = fig.querySelector(".mk-ab-stage");
    const themeBtns = [...fig.querySelectorAll("[data-ab]")];
    const mapBtn = fig.querySelector("[data-ab-map]");
    let theme = "dark", mapped = false, data = null;

    const COLORS = [["gradient", "Gradient"], ["neutral", "Neutral"], ["neutral-strong", "Neutral strong"], ["neutral-subtle", "Neutral subtle"]];
    const KINDS = [["filled", "Filled"], ["outline", "Outline"], ["ghost", "Ghost"]];
    const STATES = ["rest", "hover", "pressed", "focus"];
    const SURFACE = { light: "#FFFFFF", dark: "#141928" };
    // What goes wrong, in words (variants/ai/tokens and components/button.md)
    const NOTES = {
      dark: {
        "gradient|filled": "Focus uses a legacy token that turns pale. Small sizes: text turns black.",
        "gradient|outline": "Hover, pressed, focus: light text on a pale gradient.",
        "neutral|filled": "Pressed: text turns black.",
        "neutral|outline": "Hover, pressed, focus: text and background match.",
        "neutral|ghost": "Hover, pressed, focus: text and background match.",
        "neutral-strong|filled": "Text turns black on a dark fill, in every state.",
        "neutral-strong|outline": "Hover, pressed, focus: text and background match.",
      },
      light: {
        "neutral-subtle|outline": "White text: made for the gradient and dark surfaces.",
        "neutral-subtle|ghost": "White text: made for the gradient and dark surfaces.",
      },
    };
    const AVOID = { "gradient|ghost": "Avoided: ghost with the gradient." };
    // The mapping: one cell per need, per theme
    const NEEDS = [
      ["Primary", { light: "gradient|filled", dark: "gradient|filled" }, { dark: "md or lg only" }],
      ["Chip", { light: "gradient|outline", dark: "neutral-subtle|outline" }],
      ["Secondary", { light: "neutral|outline", dark: "neutral-subtle|outline" }],
      ["Tertiary", { light: "neutral|ghost", dark: "neutral-subtle|ghost" }],
      ["Strong", { light: "neutral-strong|filled", dark: "neutral-subtle|filled" }],
    ];

    const layer = c => c.startsWith("linear") ? c : `linear-gradient(${c}, ${c})`;
    function chip(cell, st) {
      const [bg, fg, bd, bad] = cell[theme][st];
      const s = el("span", "mk-ab-chip" + (bad ? " is-bad" : ""), null, st[0].toUpperCase() + st.slice(1));
      s.style.background = bg;
      s.style.color = fg;
      if (bd.startsWith("linear")) {
        // Gradient border: fill on the padding box, the surface under any transparent fill, gradient on the border box
        s.style.border = "2px solid transparent";
        s.style.background = `${layer(bg)} padding-box, ${layer(SURFACE[theme])} padding-box, ${bd} border-box`;
      } else if (bd) s.style.border = `2px solid ${bd}`;
      if (st === "focus") s.style.boxShadow = `0 0 0 2px ${theme === "light" ? "#FFFFFF" : "#0A0E14"}, 0 0 0 4px #6D33E0`;
      return s;
    }

    function render() {
      const grid = el("div", "mk-ab-grid");
      grid.style.setProperty("--sf", SURFACE[theme]);
      grid.classList.toggle("is-dark", theme === "dark");
      grid.classList.toggle("is-mapped", mapped);
      grid.append(el("span"));
      KINDS.forEach(([, k]) => grid.append(el("span", "mk-ab-h", null, k)));
      const used = {};
      NEEDS.forEach(([n, m, extra]) => { (used[m[theme]] ||= []).push(n + (extra && extra[theme] ? ` (${extra[theme]})` : "")); });
      COLORS.forEach(([c, cn]) => {
        grid.append(el("span", "mk-ab-r", null, cn));
        KINDS.forEach(([k]) => {
          const key = `${c}|${k}`;
          const cell = data[`${key}|md`];
          const box = el("div", "mk-ab-cell");
          const chips = el("div", "mk-ab-chips");
          STATES.forEach(st => chips.append(chip(cell, st)));
          box.append(chips);
          let bad = STATES.some(st => cell[theme][st][3]);
          if (key === "gradient|filled" && theme === "dark") bad = true;
          const note = AVOID[key] || (NOTES[theme] || {})[key];
          if (AVOID[key]) box.classList.add("is-avoid");
          else if (bad) box.classList.add("is-bad");
          else if (note) box.classList.add("is-warn");
          if (note) box.append(el("p", "mk-ab-note", null, note));
          if (used[key]) {
            box.classList.add("is-used");
            const tags = el("div", "mk-ab-tags");
            used[key].forEach(n => tags.append(el("span", null, null, n)));
            box.append(tags);
          }
          grid.append(box);
        });
      });
      const legend = el("p", "mk-ab-legend");
      legend.textContent = mapped
        ? `The mapping in ${theme}: each need lands on one cell. Everything else is dimmed.`
        : theme === "dark" ? "Red cells have at least one state below a 3:1 contrast in dark." : "In light, the source works. Neutral subtle is for gradients and dark surfaces only.";
      stage.replaceChildren(grid, legend);
      themeBtns.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.ab === theme)));
      mapBtn.setAttribute("aria-pressed", String(mapped));
    }

    themeBtns.forEach(b => b.addEventListener("click", () => { theme = b.dataset.ab; render(); }));
    mapBtn.addEventListener("click", () => { mapped = !mapped; render(); });
    onceInView(fig, () => {
      load("ai_buttons.json").then(d => { data = d; render(); live(fig); }).catch(() => fail(fig));
    }, .1);
  })();
  /* ================= Fig 14 · A brief, routed ================= */
  (() => {
    const fig = document.getElementById("cf-route");
    if (!fig) return;
    const stage = fig.querySelector(".mk-r3-stage");
    const buttons = [...fig.querySelectorAll("[data-route]")];

    const ALWAYS = ["ROUTER.md", "core/guidelines.md", "core/setup.md", "components/default-essentials.md", "core/implementation-best-practices.md", "core/accessibility.md", "foundations/resolution-model.md", "foundations/rules.md", "foundations/color.md", "foundations/typography.md", "foundations/spacing.md"];
    // Rows and Accessibility lines as they appear in ROUTER.md and each doc
    const BRIEFS = {
      settings: {
        brief: "A dark settings page with neutral switches",
        rows: [
          ["dark", ["foundations/themes.md"]],
          ["neutral", ["foundations/color-neutral.md"]],
          ["switches", ["components/switch.md"]],
        ],
        a11y: ["accessibility/02-fields-selection.md", "accessibility/11-colour-contrast-states.md", "accessibility/12-touch-pointer.md"],
        checks: ["foundations/self-check.md", "self-check in core/accessibility.md"],
      },
      chat: {
        brief: "An AI chat panel for product questions",
        rows: [
          ["AI", ["variants/ai/index.md", "variants/ai/rules.md", "variants/ai/context.md", "variants/ai/tokens.md", "foundations/token-naming.md"]],
          ["chat panel", ["patterns/chat-panel.md", "patterns/chat-input.md", "patterns/attribution-caption.md"]],
          ["components the patterns use", ["components/card.md", "components/button.md", "components/text-area.md"]],
        ],
        a11y: ["accessibility/02-fields-selection.md", "accessibility/04-buttons-links.md", "accessibility/05-keyboard-focus.md", "accessibility/06-dialogs-drawers-popovers.md", "accessibility/08-notifications-loading-status.md", "accessibility/09-images-icons.md", "accessibility/13-motion-auto-updates.md", "accessibility/14-consistent-help.md", "accessibility/15-ai-conversational.md", "accessibility/16-multi-surface.md"],
        checks: ["foundations/self-check.md", "self-check in core/accessibility.md", "variants/ai/self-check.md"],
      },
      modal: {
        brief: "A confirmation modal before deleting a device",
        rows: [
          ["confirmation modal", ["components/modal.md", "accessibility/06-dialogs-drawers-popovers.md", "accessibility/16-multi-surface.md"]],
        ],
        a11y: ["accessibility/05-keyboard-focus.md"],
        checks: ["foundations/self-check.md", "self-check in core/accessibility.md"],
      },
    };
    let timers = [];

    function group(title, files, cls, hit) {
      const g = el("div", "mk-r3-group " + cls);
      const h = el("p", "mk-r3-k");
      h.append(el("b", null, null, title));
      if (hit) h.append(" ", el("mark", null, null, `“${hit}”`));
      g.append(h);
      const ul = el("ul", "mk-r3-files");
      files.forEach(f => ul.append(el("li", null, null, f)));
      g.append(ul);
      return g;
    }

    function set(key, animate) {
      timers.forEach(clearTimeout);
      timers = [];
      const b = BRIEFS[key];
      const wrap = el("div", "mk-r3-wrap");
      const brief = el("p", "mk-r3-brief");
      brief.append(el("small", null, null, "Brief"), el("span", null, null, b.brief));
      wrap.append(brief);
      const groups = [group("1 · Always, in this order", ALWAYS, "is-always")];
      b.rows.forEach(([hit, files], i) => groups.push(group(`${i + 2} · Row matched`, files, "is-row", hit)));
      groups.push(group(`${b.rows.length + 2} · Accessibility lines`, b.a11y, "is-a11y"));
      groups.push(group(`${b.rows.length + 3} · After generating`, b.checks, "is-check"));
      const col = el("div", "mk-r3-groups");
      col.append(...groups);
      wrap.append(col);
      stage.replaceChildren(wrap);
      if (animate && !reduced()) {
        groups.forEach((g, i) => {
          g.classList.add("is-wait");
          timers.push(setTimeout(() => g.classList.remove("is-wait"), 120 + i * 260));
        });
      }
      buttons.forEach(x => x.setAttribute("aria-pressed", String(x.dataset.route === key)));
    }
    buttons.forEach(x => x.addEventListener("click", () => set(x.dataset.route, true)));
    set("settings", false);
    live(fig);
    if (!reduced()) onceInView(fig, () => set("settings", true), .3);
  })();
  /* ================= Fig 15 · Two documents, opened ================= */
  (() => {
    const fig = document.getElementById("cf-docs");
    if (!fig) return;
    const stage = fig.querySelector(".mk-d-stage");
    const buttons = [...fig.querySelectorAll("[data-doc]")];

    /* Short excerpts from the kit's docs (rule IDs removed), as typed blocks so each section
       renders like the doc reads: p = paragraph, table = {head, rows}, list = items,
       code = a real code sample, pair = Wrong / Right samples, anatomy = the drawn chat panel.
       In table cells, `x` marks code and {ok|warn|no:text} marks a status pill. */
    const DOCS = {
      button: [
        ["Summary", [
          { p: 'Actions. With `variant="ai"`, the button uses the signature gradient for primary AI actions and indigo neutrals for the rest. Its color and kind values change, and a `rounded` prop becomes available.' },
        ]],
        ["Variants", [
          { table: { head: ["Variant · color", "Light", "Dark"], rows: [
            ["Default · brand", "{ok:Works}", "{ok:Works}"],
            ["AI", "{ok:Works}", "{warn:Defective cells: follow the mapping}"],
            ["Default · neutral", "{no:No Neutral option on buttons}", "{no:No Neutral option on buttons}"],
          ] } },
        ]],
        ["Props", [
          { table: { head: ["Prop", "Values", "Rule"], rows: [
            ["`variant`", '`"ai"`', "Required for AI"],
            ["`color`", "`gradient` · `neutral` · `neutral-strong` · `neutral-subtle`", ""],
            ["`kind`", "`filled` · `outline` · `ghost`", "Never `minimal`"],
            ["`size`", "`lg` · `md` · `sm` · `xs`", "Always set it"],
            ["`iconOnly`", "boolean", "Requires `aria-label`"],
            ["`rounded`", "boolean", "AI only"],
            ["`inactive`", "boolean", "There's no `disabled` prop"],
          ] } },
        ]],
        ["Figma ↔ code", [
          { table: { head: ["In Figma", "In code"], rows: [
            ["AI - Button", '`<DDSButton variant="ai">Label</DDSButton>`'],
            ["AI - Icon button", '`<DDSButton variant="ai" iconOnly rounded aria-label="…">`'],
            ["Color = Neutral Subtle", '`color="neutral-subtle"`'],
            ["Kind = Filled / Outline / Ghost", '`kind="filled"` / `"outline"` / `"ghost"`'],
            ["Size = Large … Extra Small", '`size="lg"` … `"xs"`'],
          ] } },
        ]],
        ["Choosing values", [
          { table: { head: ["Need", "Light", "Dark"], rows: [
            ["Primary AI action", "filled · gradient", "same, `lg` or `md` only"],
            ["Suggestion / follow-up chip", "outline · gradient", "outline · neutral-subtle"],
            ["Secondary action", "outline · neutral", "outline · neutral-subtle"],
            ["Destructive action", "{no:None in AI}", "A default-variant button, outside the AI region"],
          ] } },
        ]],
        ["Sizes", [
          { table: { head: ["Size", "Height", "Text"], rows: [
            ["`lg`", "48", "Body 2 Semibold 16/24"],
            ["`md`", "40", "Body 2 Semibold 16/24"],
            ["`sm`", "32", "Body 3 Semibold 14/20"],
            ["`xs`", "24", "Body 3 Semibold 14/20"],
          ] } },
          { p: "Outline border is 2px. Width hugs content." },
        ]],
        ["Tokens", [
          { p: "Component tier, applied by the component. Light values are listed here; every dark value is in `data/ai-tokens.json`." },
          { p: "Most of these color tokens are identical in dark, which is the root cause of the dark defects." },
        ]],
        ["States", [
          { table: { head: ["State", "When"], rows: [
            ["Hover", "Pointer only, never required for function"],
            ["Pressed", "Active pointer or keyboard press"],
            ["Focus", "Two rings; the background is the hover background"],
            ["Inactive", "The `inactive` prop. Never `disabled`"],
          ] } },
        ]],
        ["Accessibility", [
          { list: [
            'Icon-only buttons get a specific `aria-label` ("Send message", not "Button"). The icon gets `aria-hidden`.',
            "Prefer `sm` or larger for touch.",
            "Plus the topic files named on the doc's Accessibility line.",
          ] },
        ]],
        ["Wrong / Right", [
          { pair: [
            ["Wrong", "Light-theme choices inside a dark section. The small gradient button gets black text, and the neutral outline's hover disappears.",
              '<section className="dds--dark-mode">\n!  <DDSButton variant="ai" size="sm">Ask AI</DDSButton>\n!  <DDSButton variant="ai" kind="outline" color="neutral"\n!    size="md">Cancel</DDSButton>\n</section>'],
            ["Right", "The dark choices: md or larger for the gradient, neutral-subtle for the outline.",
              '<section className="dds--dark-mode">\n!  <DDSButton variant="ai" size="md">Ask AI</DDSButton>\n!  <DDSButton variant="ai" kind="outline" color="neutral-subtle"\n!    size="md">Cancel</DDSButton>\n</section>'],
          ] },
        ]],
        ["Open decisions", [
          { p: "The open questions that touch this doc. Each has an interim rule in `open-decisions.md`:" },
          { list: ["The dark defects", "Ghost with the gradient", "How Figma props map to code", "Contrast gaps in the source"] },
        ]],
      ],
      chat: [
        ["Summary", [
          { p: 'An assistant panel: a gradient header, a message list (user bubbles on the right, AI responses on the left), follow-up chips and the chat input.' },
          { p: 'The panel is a `DDSCard variant="ai"` with no padding, so the header bleeds to the edges.' },
        ]],
        ["Anatomy", [{ anatomy: true }]],
        ["Slots", [
          { table: { head: ["#", "Slot", "Component / props"], rows: [
            ["0", "Panel", '`DDSCard variant="ai"`, no padding'],
            ["1", "Header", "Canonical gradient, white text"],
            ["2", "User bubble", "AI neutral fill, white text"],
            ["3", "AI response", "No bubble; sparkles in gradient text"],
            ["4", "Caption", "Attribution caption pattern"],
            ["7", "Input", "Chat input pattern"],
          ] } },
          { p: "Required: 0, 1, 2, 3, 4, 7. Optional: status badge, header controls (both or neither), thumbs and read-aloud, follow-ups." },
        ]],
        ["States", [
          { table: { head: ["State", "What shows"], rows: [
            ["Empty", "A welcome line and suggestion chips"],
            ["Generating", "The AI loading indicator in slot 3; send turns into stop"],
            ["Error", 'Error text and a "Retry" secondary AI button'],
          ] } },
        ]],
        ["Accessibility", [
          { list: [
            'The message list is `role="log"` with `aria-live="polite"`.',
            "Visually hidden speaker labels on every message.",
            "Specific labels on header controls.",
            "The panel title names the region through `aria-labelledby`.",
          ] },
        ]],
        ["Canonical code", [
          { code: '<section aria-labelledby="chat-title" ref={ref}>\n  <DDSCard variant="ai">\n    <header className="dds__px--md dds__py--sm" …>\n      <DDSIcon type="font-icon" name="sparkles" size="md" aria-hidden="true" />\n      <p id="chat-title" className="dds__body--3-strong">Virtual Assistant</p>\n      …\n// t = useDdsTheme(ref): every button takes its props from aiButton' },
        ]],
        ["Anti-patterns", [
          { list: [
            "`--dds-color-text-neutral` for header text. It turns black in dark.",
            "The gradient as the background of the panel body or messages.",
            "The panel body on the AI tinted surface: ghost and outline hovers disappear.",
            "An AI response in a brand-blue bubble.",
          ], bad: true },
        ]],
        ["Open decisions", [
          { p: "The open questions that touch this pattern, each with an interim rule:" },
          { list: ["Text on saturated fills", "The sparkles color", "AI response styling in chat", "Hovers on tinted surfaces"] },
        ]],
      ],
    };

    // Inline text: `x` → <code>, {ok|warn|no:text} → status pill
    function inline(parent, text) {
      const re = /`([^`]+)`|\{(ok|warn|no):([^}]+)\}/g;
      let last = 0, m;
      while ((m = re.exec(text))) {
        if (m.index > last) parent.append(text.slice(last, m.index));
        parent.append(m[1] ? el("code", null, null, m[1]) : el("span", "mk-d-pill is-" + m[2], null, m[3]));
        last = re.lastIndex;
      }
      if (last < text.length) parent.append(text.slice(last));
      return parent;
    }

    function anatomy() {
      const wrap = el("div", "mk-d-anat");
      const mock = el("div", "mk-d-anat-mock");
      mock.setAttribute("aria-hidden", "true");
      const n = k => el("i", "mk-d-num", null, String(k));
      const part = (cls, k, ...kids) => { const d = el("div", "mk-d-a " + cls); d.append(n(k), ...kids); return d; };
      mock.append(
        part("is-head", 1, el("span", null, null, "✦ Virtual Assistant"), el("small", null, null, "BETA")),
        part("is-user", 2, el("span", null, null, "user message")),
        part("is-ai", 3, el("span", null, null, "✦ AI response text …")),
        part("is-cap", 4, el("span", null, null, "Generated by AI based on …")),
        part("is-acts", 5, el("span", null, null, "👍 👎 🔊")),
        part("is-chip", 6, el("span", null, null, "follow-up chip")),
        part("is-input", 7, el("span", null, null, "chat input")),
      );
      const ol = el("ol", "mk-d-anat-legend");
      ["Header, on the gradient", "User bubble", "AI response", "Caption", "Actions row", "Follow-ups", "Chat input"]
        .forEach(t => ol.append(el("li", null, null, t)));
      wrap.append(mock, ol);
      return wrap;
    }

    function block(b) {
      if (b.p) return inline(el("p", "mk-d-p"), b.p);
      if (b.list) {
        const ul = el("ul", "mk-d-list" + (b.bad ? " is-bad" : ""));
        b.list.forEach(t => ul.append(inline(el("li"), t)));
        return ul;
      }
      if (b.code) return el("pre", "mk-d-code", null, b.code);
      if (b.anatomy) return anatomy();
      if (b.pair) {
        const d = el("div", "mk-d-pair");
        b.pair.forEach(([k, note, code]) => {
          const c = el("div", "mk-d-pair-c is-" + k.toLowerCase());
          c.append(el("b", null, null, k));
          if (note) c.append(el("p", null, null, note));
          // Lines starting with "!" are the ones that differ between Wrong and Right
          const pre = el("pre", "mk-d-code");
          const lines = el("span", "mk-d-lines");
          code.split("\n").forEach(line => {
            const diff = line.startsWith("!");
            lines.append(el("span", diff ? "mk-d-line is-diff" : "mk-d-line", null, diff ? line.slice(1) : line));
          });
          pre.append(lines);
          c.append(pre);
          d.append(c);
        });
        return d;
      }
      const wrap = el("div", "mk-d-tw");
      const t = el("table", "mk-d-table");
      const hr = el("tr");
      b.table.head.forEach(h => hr.append(el("th", null, null, h)));
      t.append(el("thead"), el("tbody"));
      t.tHead.append(hr);
      b.table.rows.forEach(r => {
        const tr = el("tr");
        r.forEach((c, i) => tr.append(inline(el(i === 0 ? "th" : "td"), c)));
        tr.firstChild.scope = "row";
        t.tBodies[0].append(tr);
      });
      wrap.append(t);
      return wrap;
    }

    let doc = "button", sec = 0;
    function render(focusTab) {
      const list = DOCS[doc];
      const tabs = el("div", "mk-d-tabs");
      tabs.setAttribute("role", "group");
      tabs.setAttribute("aria-label", "Section");
      list.forEach(([name], i) => {
        const b = el("button", "mk-d-tab");
        b.type = "button";
        b.append(el("small", null, null, String(i + 1).padStart(2, "0")), name);
        b.setAttribute("aria-pressed", String(i === sec));
        b.addEventListener("click", () => { sec = i; render(true); });
        tabs.append(b);
      });
      const pane = el("div", "mk-d-pane");
      pane.setAttribute("aria-live", "polite");
      const head = el("div", "mk-d-head");
      head.append(el("small", null, null, doc === "button" ? "components/button.md" : "patterns/chat-panel.md"), el("h4", null, null, list[sec][0]));
      pane.append(head, ...list[sec][1].map(block));
      const foot = el("p", "mk-d-foot", null, `Section ${sec + 1} of ${list.length}`);
      pane.append(foot);
      stage.replaceChildren(tabs, pane);
      if (focusTab) tabs.children[sec].focus();
      buttons.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.doc === doc)));
    }
    buttons.forEach(b => b.addEventListener("click", () => { doc = b.dataset.doc; sec = 0; render(); }));
    render();
    live(fig);
  })();
})();
