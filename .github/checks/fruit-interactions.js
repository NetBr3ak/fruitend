// Evaluate this expression in a fresh page (English or Polish).
(async () => {
  const q = sel => document.querySelector(sel);
  const check = (value, message) => { if (!value) throw new Error(message); };
  const settle = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  const pl = document.documentElement.lang === "pl";
  const motion = q("#motion");
  const stopped = motion.checked;
  const dial = q(".dial");
  const key = key => dial.dispatchEvent(new KeyboardEvent("keydown", {key, cancelable:true}));
  document.querySelector("#harvest").scrollIntoView();
  await settle();
  check(getComputedStyle(q("header")).position === "fixed", "Header left the calendar");
  const local = pl ? "Zbiory" : "In season";
  const july = pl ? "Od lipca do września, pełnia sezonu w\u00a0sierpniu" : "July to September, peaking in August";
  const imports = pl ? "Kiwi i ananasy pochodzą z importu przez cały rok." : "Kiwi and pineapple are imported year-round.";
  check(q(".crop p").textContent.replaceAll("\u00a0"," ") === imports, "Year-round imports");
  const may = pl ? "Od końca maja do lipca" : "Late May to July";
  const august = pl ? "Pełnia sezonu" : "Peak season";
  const hues = new Set();
  key("Home");
  const previous = q(".chooser button"), next = q(".chooser button:last-child");
  key("ArrowDown");
  previous.focus();
  previous.click();
  check(document.activeElement === previous && previous.getAttribute("aria-disabled") === "true", "January focus");
  previous.click();
  for (let month = 1; month <= 12; month++) {
    const expected = [
      [6,7].includes(month) ? local : may,
      month === 8 ? august : [7,9].includes(month) ? local : july
    ];
    const shown = [...document.querySelectorAll("dd")].map(el => el.textContent);
    check(JSON.stringify(expected) === JSON.stringify(shown), "Harvest in month " + month);
    check(+dial.getAttribute("aria-valuenow") === month, "Month value");
    check(dial.getAttribute("aria-valuetext") === q(".picked").textContent, "Month label");
    const pictures = [...document.querySelectorAll("dt i")];
    check(pictures.length === 2, "Both harvest photographs");
    for (const [i, picture] of pictures.entries()) {
      const ripe = (i ? [7,8,9] : [5,6,7]).includes(month);
      check(Math.abs(parseFloat(getComputedStyle(picture).scale) - (ripe ? 1 : .8)) < .01, "Ripeness in month " + month);
    }
    check(+getComputedStyle(q("dt i > img + img")).opacity === +(month === 8), "Bloom in August");
    check(q("a.tool[hreflang]").search === "?month=" + month, "Language keeps month");
    hues.add(getComputedStyle(q("#harvest")).backgroundColor);
    key("ArrowRight");
  }
  check(hues.size === 12, "Season colours");
  key("ArrowUp");
  next.focus();
  next.click();
  check(document.activeElement === next && next.getAttribute("aria-disabled") === "true", "December focus");
  next.click();
  check(+dial.getAttribute("aria-valuenow") === 12, "December end stop");
  if (!motion.checked) motion.click();
  for (const section of document.querySelectorAll(".season")) {
    section.scrollIntoView();
    await settle();
    const stage = section.querySelector(".stage");
    check(+getComputedStyle(stage).getPropertyValue("--cut") === 1, "Incomplete still " + section.id);
    const button = section.querySelector(".cut");
    button.click();
    check(stage.classList.contains("closed"), "Reset " + section.id);
    button.click();
    check(!stage.classList.contains("closed"), "Cut " + section.id);
    if (section.id === "kiwi") {
      q(".flip").click();
      check(getComputedStyle(q(".skin")).visibility === "hidden", "Skin still visible");
      check(getComputedStyle(q(".face")).visibility === "visible", "Cut side missing");
      check(getComputedStyle(q(".face")).backgroundImage.includes("face-kiwi.avif"), "Wrong face");
      q(".flip").click();
    }
  }
  motion.click();
  q("#strawberry").scrollIntoView();
  await settle();
  q(".cut").click();
  check(getComputedStyle(q(".stage")).animationName.includes("press"), "Button did not restart cut");
  const press = q(".stage").getAnimations().find(a => a.animationName === "press");
  press.pause();
  press.currentTime = 310;
  const progress = () => parseFloat(getComputedStyle(q(".stage")).getPropertyValue("--cut"));
  const before = progress();
  q(".cut").click();
  check(before > .2 && Math.abs(progress() - before) < .02, "Second press skipped a frame");
  check(q("footer").classList.contains("strawberry"), "Last fruit in credits");
  const selection = getSelection();
  for (const heading of document.querySelectorAll(".stage h2[data-word]")) {
    selection.selectAllChildren(heading);
    check(selection.toString().trim() === heading.dataset.word, "Name must select once");
  }
  selection.removeAllRanges();
  if (stopped) motion.click();
  check(document.documentElement.scrollWidth <= innerWidth, "Horizontal overflow");
  return "12 months, ripeness, focus, stills, flip, replay, names and motion passed";
})()
