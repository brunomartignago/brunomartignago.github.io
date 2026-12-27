/* Featured project 3 visual: "Suggest, then review".
   The annotation tool in one window: a page is scanned, dashed suggestions appear, then each one
   is reviewed, least sure first: accepted, fixed or rejected. Loops while on screen.
   The boxes are a simplified USA.gov; the labels follow the review in pages/research3.html.
   Replaces the static image inside #draft. Needs js/motion.js (window.Motion). */
(() => {
  const root = document.getElementById("draft");
  const Motion = window.Motion;
  if (!root || !Motion) return;

  // [x, y, w, h] in % of the page, suggested label, how sure (0 = no label yet), final label (null = rejected)
  const ITEMS = [
    { b: [5, 5, 9, 11], s: "Link", c: 85, f: "Link" },
    { b: [22, 7, 14, 6], s: "Link", c: 85, f: "Link" },
    { b: [40, 7, 14, 6], s: "Link", c: 85, f: "Link" },
    { b: [58, 7, 14, 6], s: "Link", c: 85, f: "Link" },
    { b: [84, 5, 11, 9], s: "Link", c: 80, f: "Button" },
    { b: [5, 22, 38, 34], s: "?", c: 0, f: "Illustration" },
    { b: [49, 25, 42, 11], s: "Heading", c: 95, f: "Heading" },
    { b: [49, 40, 36, 7], s: "Text", c: 50, f: "Text" },
    { b: [90, 50, 5, 6], s: "?", c: 0, f: null },
    { b: [5, 64, 27, 21], s: "?", c: 0, f: "Illustration" },
    { b: [36.5, 64, 27, 21], s: "?", c: 0, f: "Illustration" },
    { b: [68, 64, 27, 21], s: "?", c: 0, f: "Illustration" },
    { b: [5, 88, 22, 6], s: "Heading", c: 95, f: "Heading" },
    { b: [36.5, 88, 22, 6], s: "Heading", c: 95, f: "Heading" },
    { b: [68, 88, 22, 6], s: "Heading", c: 95, f: "Heading" },
  ];
  const COLORS = { Link: "#60FFA2", Button: "#FD93E2", Heading: "#FFF260", Text: "#60E7FF", Illustration: "#FFB37A" };

  const body = root.querySelector(".viz-body");
  const chip = root.querySelector(".viz-chip");
  const [footLeft, footRight] = root.querySelectorAll(".viz-foot span");
  body.textContent = "";

  const div = cls => { const e = document.createElement("div"); e.className = cls; return e; };
  const scan = div("anatomy-scan");
  const boxes = ITEMS.map(it => {
    const e = div("dr-box");
    const [x, y, w, h] = it.b;
    Object.assign(e.style, { left: x + "%", top: y + "%", width: w + "%", height: h + "%" });
    const tag = document.createElement("span");
    e.append(tag);
    body.append(e);
    return e;
  });
  body.append(scan);

  const order = ITEMS.map((_, i) => i).sort((a, b) => ITEMS[a].c - ITEMS[b].c || a - b);
  const setChip = (state, text) => { chip.dataset.state = state; chip.textContent = text; };

  function reset() {
    boxes.forEach(e => { e.className = "dr-box"; e.style.removeProperty("--c"); e.firstChild.textContent = ""; });
    scan.classList.remove("on");
  }
  function suggest(i) {
    boxes[i].classList.add("is-dash");
    boxes[i].firstChild.textContent = ITEMS[i].s;
  }
  function settle(i) {
    const { f } = ITEMS[i];
    boxes[i].classList.remove("is-dash", "is-now");
    if (!f) { boxes[i].classList.add("is-out"); return; }
    boxes[i].classList.add("is-done");
    boxes[i].style.setProperty("--c", COLORS[f]);
    boxes[i].firstChild.textContent = f;
  }
  const kept = ITEMS.filter(x => x.f).length;
  const total = `${kept} kept · ${ITEMS.length - kept} rejected`;

  if (Motion.reduced()) {
    ITEMS.forEach((_, i) => settle(i));
    setChip("classified", "labeled");
    footLeft.textContent = "you review";
    footRight.textContent = total;
    return;
  }

  let token = 0;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  async function loop() {
    const t = ++token;
    const off = () => t !== token;
    while (!off()) {
      reset();
      setChip("scanning", "finding");
      footLeft.textContent = "the tool drafts";
      footRight.textContent = "0 suggestions";
      await wait(700);
      if (off()) return;

      scan.classList.add("on");
      let n = 0;
      for (let s = 0; s <= 50; s++) {
        scan.style.top = s * 2 + "%";
        ITEMS.forEach((it, i) => {
          if (it.b[1] <= s * 2 && !boxes[i].classList.contains("is-dash")) { suggest(i); n++; }
        });
        footRight.textContent = `${n} suggestions`;
        await wait(32);
        if (off()) return;
      }
      scan.classList.remove("on");
      await wait(900);
      if (off()) return;

      footLeft.textContent = "you review";
      for (let k = 0; k < order.length; k++) {
        const i = order[k], it = ITEMS[i];
        boxes[i].classList.add("is-now");
        setChip("live", "reviewing");
        footRight.textContent = it.c ? `${it.s} · ${it.c}% sure` : "label missing";
        await wait(k < 6 ? 620 : 260);
        if (off()) return;
        settle(i);
        footRight.textContent = !it.f ? "rejected" : it.f === it.s ? "accepted" : `fixed → ${it.f}`;
        await wait(k < 6 ? 420 : 140);
        if (off()) return;
      }
      setChip("classified", "labeled");
      footRight.textContent = total;
      await wait(3200);
    }
  }

  let onScreen = false;
  let playing = false;
  const update = () => {
    const should = onScreen && !document.hidden;
    if (should === playing) return;
    playing = should;
    if (should) loop();
    else token++;
  };
  new IntersectionObserver(entries => {
    onScreen = entries[entries.length - 1].isIntersecting;
    update();
  }, { threshold: 0.35 }).observe(root);
  document.addEventListener("visibilitychange", update);
})();
