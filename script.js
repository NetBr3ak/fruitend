(() => {
  const one = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const root = document.documentElement;
  const motion = one("#motion");
  const theme = one("#theme");
  const footer = one("footer");
  const sections = all("main section,footer");
  const links = all("nav a");
  const bar = one("header");
  const pl = root.lang === "pl";
  const spring = getComputedStyle(root).getPropertyValue("--spring");
  const clamp = (x, max) => Math.min(Math.max(x, 0), max);
  const stages = all(".stage");

  const language = one(".tool[hreflang]");
  function localize() {
    language.hash = current === sections[0] ? "" : current.id;
    language.search = current === harvest ? "?month=" + (month + 1) : "";
  }
  let current, offset = 0;
  function update() {
    const next = sections.findLast(section => section.getBoundingClientRect().top <= innerHeight / 2);
    if (!next) return;
    offset = next.getBoundingClientRect().top;
    next.firstElementChild.label?.();
    if (next === current) return;
    current = next;
    bar.className = next === footer ? next.className : next.id;
    for (const link of links) link.ariaCurrent = link.hash === "#" + next.id || null;
    localize();
  }
  addEventListener("scroll", update, {passive:true});
  addEventListener("load", update); // WebKit can run the script before the styles are laid out.
  addEventListener("resize", () => {
    all(".stage.split").forEach(reset);
    update();
  });

  function stop() {
    stages.forEach(reset);
    if (current) {
      const top = current.getBoundingClientRect().top;
      scrollBy(0, top - (current.matches(".season") ? Math.max(0,offset) : offset));
    }
    choose(month);
  }

  for (const [box, system, on, off] of [
    [motion, matchMedia("(prefers-reduced-motion: reduce)"), "off", "on"],
    [theme, matchMedia("(prefers-color-scheme: dark)"), "dark", "light"]
  ]) {
    const key = "fruitend:" + box.id;
    let chosen;
    try { chosen = localStorage[key]; } catch { /* Session only. */ }
    const reversed = () => box === theme && system.matches;
    const restore = () => { box.checked = (chosen ? chosen === on : system.matches) !== reversed(); };
    restore();
    box.addEventListener("change", () => {
      chosen = box.checked !== reversed() ? on : off;
      try { localStorage[key] = chosen; } catch { /* Session only. */ }
      if (box === motion) stop();
    });
    system.addEventListener("change", () => {
      const was = box.checked;
      restore();
      if (box === motion && was !== box.checked) stop();
    });
  }

  const pending = new Set();
  function loadOriginal(img) {
    const original = new Image();
    original.src = img.src.replace("/small/", "/");
    original.decode().then(() => {
      img.src = original.src;
      pending.delete(img);
    }, () => pending.add(img));
  }
  const upgrade = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      target.querySelectorAll("img").forEach(loadOriginal);
      upgrade.unobserve(target);
    }
  }, {rootMargin:"0px 0px " + (!motion.checked && CSS.supports("animation-timeline:view()") ? "30%" : "-1px")});
  all(".season:not(.strawberry)").forEach(section => upgrade.observe(section));
  upgrade.observe(one("dt i > img").parentNode);
  addEventListener("online", () => {
    for (const img of document.images) if (!img.naturalWidth) img.src = img.src;
    pending.forEach(loadOriginal);
  });

  const canvas = one("canvas");
  const context = canvas.getContext("2d");
  const mask = document.createElement("canvas").getContext("2d");
  const bare = canvas.previousElementSibling;
  let last, frame;
  function lift() {
    cancelAnimationFrame(frame);
    last = null;
  }
  function clearBloom() {
    lift();
    mask?.clearRect(0,0,canvas.width,canvas.height);
    context?.clearRect(0, 0, canvas.width, canvas.height);
  }
  function rub(event) {
    if (!context || !mask || motion.checked || !bare.naturalWidth) return;
    const box = canvas.getBoundingClientRect();
    const size = Math.round(box.width * Math.min(devicePixelRatio, innerWidth < 700 ? 1.5 : 2));
    if (!size) return;
    if (canvas.width !== size || canvas.height !== size) mask.canvas.width = mask.canvas.height = canvas.width = canvas.height = size;
    const x = (event.clientX - box.left) / box.width * size;
    const y = (event.clientY - box.top) / box.height * size;
    last ??= {x,y};
    const dx = x-last.x, dy = y-last.y;
    const steps = Math.max(1,Math.ceil(Math.hypot(dx,dy)/(.02*size)));
    for (let i=1; i<=steps; i++) {
      const a = last.x + i*dx/steps, b = last.y + i*dy/steps;
      const r = .115 * size;
      const ink = mask.createRadialGradient(a,b,.6*r,a,b,r);
      ink.addColorStop(0,"black");
      ink.addColorStop(1,"transparent");
      mask.fillStyle = ink;
      mask.fillRect(a-r,b-r,2*r,2*r);
    }
    context.clearRect(0,0,size,size);
    context.drawImage(mask.canvas,0,0);
    context.save();
    context.globalCompositeOperation = "source-in";
    context.translate(size/2,size/2);
    context.rotate(-Math.PI/18);
    context.drawImage(bare,-size/2,-size/2,size,size);
    context.restore();
    last = {x,y};
  }

  const value = (node,key) => getComputedStyle(node).getPropertyValue(key);
  const set = (node,key,v) => node.style.setProperty(key,v);
  const part = (parent,name) => {
    const node = document.createElement("div");
    node.className = name;
    parent.append(node);
    return node;
  };
  function remember(stage, angle) {
    root.classList.add("sliced");
    footer.className = stage.parentElement.id;
    set(footer,"--slash",angle);
    footer.firstElementChild.replaceChildren(stage.querySelector(".fruit").cloneNode(true));
  }
  function reset(stage) {
    stage.opening?.cancel();
    stage.closing?.cancel();
    stage.closing = null;
    stage.className = "stage";
    stage.querySelector(".flip")?.setAttribute("aria-pressed", "false");
    stage.querySelectorAll(".half,.trail").forEach(node => node.remove());
    if (stage.contains(canvas)) clearBloom();
    stage.label();
  }

  // Sample alpha along the blade.
  function swipe(stage, start, end, face) {
    const board = stage.querySelector(".board"), box = board.getBoundingClientRect();
    const x = start.clientX - box.x, y = start.clientY - box.y;
    const dx = end.clientX - start.clientX, dy = end.clientY - start.clientY;
    const distance = Math.hypot(dx,dy);
    if (!face) {
      const line = board.querySelector(".trail") || part(board,"trail");
      line.style.transform = `translate(${x}px,${y}px) rotate(${Math.atan2(dy,dx)}rad) scaleX(${distance})`;
      return;
    }
    const a = Math.atan(dy/(dx || .001)), u = Math.cos(a), v = Math.sin(a);
    const extent = Math.ceil(Math.hypot(box.width,box.height));
    const half = part(board,"half");
    half.ariaHidden = true;
    const clip = part(half,"clip");
    const fruit = board.querySelector(".fruit").cloneNode(true);
    clip.append(fruit);
    const rect = fruit.getBoundingClientRect();
    const strip = document.createElement("canvas");
    strip.width = extent * 2;
    strip.height = 1;
    const c = strip.getContext("2d");
    c.translate(extent,.5);
    c.rotate(-a);
    c.translate(rect.x + rect.width/2 - start.clientX,rect.y + rect.height/2 - start.clientY);
    c.rotate(parseFloat(value(fruit,"rotate")) * Math.PI/180);
    const scale = parseFloat(value(fruit.firstElementChild,"scale")) || 1;
    c.scale(scale,scale);
    c.translate(-fruit.offsetWidth/2,-fruit.offsetHeight/2);
    for (const img of fruit.querySelectorAll("img")) {
      if (img.naturalWidth) c.drawImage(img,img.offsetLeft,img.offsetTop,img.offsetWidth,img.offsetHeight);
    }
    const data = c.getImageData(0,0,strip.width,1).data;
    let first, last, hit;
    for (let i=-extent;i<extent;i++) {
      if (data[(i+extent)*4+3] < 128) continue;
      first ??= i;
      last = i;
      if (Math.abs(i) <= distance && i*(dx || 1) >= 0) hit = true;
    }
    half.remove();
    if (!hit) return false;
    reset(stage);
    const middle = (first+last)/2;
    const cx = x+middle*u, cy = y+middle*v;
    const gap = Math.min(box.width,box.height)*.082;
    const heading = stage.firstElementChild;
    const slope = clamp(35 + Math.tan(a)*heading.offsetWidth/heading.offsetHeight*50,70)-35;
    set(stage,"--slope",slope);
    for (const sign of [-1,1]) {
      const side = sign < 0 ? half : half.cloneNode(true);
      board.append(side);
      const points = [[-1,0],[1,0],[1,sign],[-1,sign]].map(([p,q]) =>
        `${100*(x+2*extent*(p*u-q*v))/box.width}% ${100*(y+2*extent*(p*v+q*u))/box.height}%`);
      side.firstChild.style.clipPath = "polygon("+points.join()+")";
      set(side,"--dx",-sign*v*gap+"px");
      set(side,"--dy",sign*u*gap+"px");
    }
    const flesh = part(board.lastChild,"flesh");
    flesh.style.cssText = `left:${cx}px;top:${cy}px;width:${last-first}px;rotate:${a}rad;background-image:url(${face})`;
    set(stage,"--x",cx+"px");
    set(stage,"--y",cy+"px");
    remember(stage,a+"rad");
    stage.classList.add("split");
    if (!motion.checked) stage.opening = stage.animate({"--cut":[0,1]}, {duration:450,easing:spring});
    return true;
  }

  const outside = new IntersectionObserver(entries => {
    for (const entry of entries) if (!entry.isIntersecting) reset(entry.target);
  });
  for (const stage of stages) {
    const board = stage.querySelector(".board"), fruit = board.firstElementChild;
    const berry = stage.contains(canvas), flip = board.querySelector(".flip");
    const button = board.querySelector(".cut"), text = button.querySelector("b"), action = text.textContent;
    const id = stage.parentElement.id;
    const face = one(".strawberry img").src.replace("strawberry-0","face-"+id);
    const classes = stage.classList;
    const read = () => +value(stage,"--cut");
    let start;
    stage.label = () => {
      const undo = motion.checked && !classes.contains("closed");
      const replay = !motion.checked && (classes.contains("play") || classes.contains("split") ||
        !berry && stage.parentElement.getBoundingClientRect().top < -.17*innerHeight);
      const name = undo ? (pl ? "Cofnij" : "Undo") : replay ? (pl ? "Powtórz" : "Replay") : action;
      if (text.textContent !== name) text.textContent = name;
      button.classList.toggle("undo",undo);
    };
    reset(stage);
    outside.observe(stage);
    function close() {
      if (motion.checked || stage.closing) return;
      const back = classes.replace("flipped","turning");
      stage.closing = stage.animate({"--cut":[back ? 0 : read(),0]}, {duration:back ? 450 : 110,easing:"ease-out",fill:"forwards"});
    }
    function finish(fn) {
      const done = () => { fn(); stage.label(); };
      if (stage.closing?.playState === "running") stage.closing.onfinish = done;
      else done();
    }
    function cut() {
      if (classes.contains("flipped") || classes.contains("split")) close();
      const closed = classes.contains("closed");
      if (!berry && (!motion.checked || closed)) remember(stage, {strawberry:-72,kiwi:-90,pineapple:-83}[id]+"deg");
      const from = stage.closing ? 0 : read();
      finish(() => {
        reset(stage);
        if (motion.checked) classes.toggle("closed",!closed);
        else {
          set(stage,"--from",from);
          void stage.offsetHeight;
          classes.add("play");
        }
      });
    }
    button.onclick = cut;
    if (flip) {
      const caption = flip.querySelector("b"), turn = caption.textContent;
      flip.onclick = () => {
        const back = flip.ariaPressed === "true";
        flip.ariaPressed = !back;
        caption.textContent = turn;
        const {style} = fruit.querySelector(".face"), photo = new Image();
        style.backgroundImage = `url(${face})`;
        photo.onerror = () => {
          style.backgroundImage = "";
          if (flip.ariaPressed !== "true") return;
          reset(stage);
          caption.textContent = pl ? "Ponów" : "Retry";
        };
        photo.src = face;
        close();
        finish(() => {
          reset(stage);
          if (back) {
            if (!motion.checked) stage.opening = stage.animate({"--cut":[0,read()]}, {duration:180,easing:"ease-out"});
            return;
          }
          flip.ariaPressed = true;
          classes.add("flipped");
        });
      };
    }
    const target = berry ? fruit : board;
    target.ondragstart = () => false;
    target.onpointerdown = event => {
      if (event.button || !event.isPrimary || event.target.closest("button")) return;
      event.preventDefault();
      if (!berry) new Image().src = face;
      start = event;
      target.setPointerCapture(event.pointerId);
    };
    target.onpointerleave = lift;
    target.onpointermove = event => {
      if (!event.isPrimary) return;
      if (berry) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => rub(event));
      } else if (start && !motion.checked && Math.hypot(start.clientX-event.clientX,start.clientY-event.clientY) >= 10) {
        close();
        swipe(stage,start,event);
      }
    };
    function cancel() {
      lift();
      start = null;
      if (!stage.closing) return;
      const from = read();
      stage.closing.cancel();
      stage.closing = null;
      board.querySelector(".trail")?.remove();
      classes.replace("turning","flipped");
      stage.opening?.cancel();
      stage.opening = stage.animate({"--cut":[from,read()]}, {duration:110,easing:"ease-out"});
    }
    target.onpointerup = event => {
      if (!start || !event.isPrimary) return;
      const origin = start;
      start = null;
      if (Math.hypot(origin.clientX-event.clientX,origin.clientY-event.clientY) < 10) {
        if (fruit.contains(origin.target)) cut();
        else cancel();
      } else if (!berry) {
        close();
        finish(() => {
          if (!swipe(stage,origin,event,face)) cancel();
        });
      }
    };
    target.onpointercancel = cancel;
    target.onlostpointercapture = () => { if (start) cancel(); };
  }

  const calendar = one(".calendar"), dial = one(".dial"), months = all(".dial span");
  const [prev,next] = all(".chooser button");
  const harvest = one("#harvest");
  const results = all("dd");
  const dates = results.map(row => row.textContent);
  const years = all("dt .year");
  const mark = (year,m) => [...year.children].forEach((cell,i) => cell.classList.toggle("now", i === m));
  for (const year of all(".when .year")) mark(year,new Date().getMonth());
  addEventListener("beforeprint", () => {
    stages.forEach(reset);
    results.forEach((row,i) => { row.textContent = dates[i]; });
  });
  addEventListener("afterprint", () => choose(month));

  let month = new URLSearchParams(location.search).get("month") - 1;
  if (!(month in months)) month = new Date().getMonth();
  let drag;
  function spin(position, animate) {
    set(calendar,"--glide",animate && !motion.checked ? `--spin 450ms ${spring}` : "none");
    set(calendar,"--spin",position * 30);
  }
  function show(index,smooth) {
    month = clamp(Math.round(index),11);
    dial.ariaValueNow = month + 1;
    dial.ariaValueText = months[month].textContent;
    months.forEach((option,i) => option.classList.toggle("picked", i === month));
    if (current) localize();
    prev.ariaDisabled = !month;
    next.ariaDisabled = month === 11;
    root.style.transition = smooth && !motion.checked ? "--hue 240ms" : "";
    set(root,"--hue",[225,250,152,134,115,91,76,45,33,23,-42,-95][month]);
    set(harvest,"--sun",month * 30 + "deg");
    [[5,6],[6,7,8]].forEach((season,i) => {
      const ripe = season.includes(month);
      results[i].textContent = !ripe ? dates[i] : i && month === 7 ? (pl ? "Pełnia sezonu" : "Peak season") : pl ? "W sezonie" : "In season";
      results[i].parentNode.className = ripe || !i && month === 4 ? "" : "off";
      mark(years[i],month);
    });
  }
  function choose(index, animate = false) {
    show(index,animate);
    spin(month,animate);
  }
  prev.onclick = e => choose(month - 1, e.detail);
  next.onclick = e => choose(month + 1, e.detail);
  dial.onkeydown = event => {
    const target = {Home:0,End:11,ArrowUp:month-1,ArrowRight:month+1,ArrowDown:month+1,ArrowLeft:month-1}[event.key];
    if (target === undefined) return;
    event.preventDefault();
    choose(target);
  };
  dial.onpointerdown = event => {
    if (event.button || !event.isPrimary) return;
    event.preventDefault();
    dial.focus({preventScroll:true});
    const position = parseFloat(value(calendar,"--spin")) / 30;
    if (Math.round(position) !== month) show(position,true);
    spin(position,false);
    drag = {y:event.clientY, time:event.timeStamp, from:position, now:position, velocity:0};
    dial.setPointerCapture(event.pointerId);
  };
  dial.onpointermove = event => {
    if (!drag || !event.isPrimary) return;
    const delta = (drag.y - event.clientY) / months[0].offsetHeight;
    drag.now += delta;
    drag.velocity = .4 * drag.velocity + .6 * delta / Math.max(8, event.timeStamp - drag.time);
    drag.time = event.timeStamp;
    drag.y = event.clientY;
    const limit = clamp(drag.now,11), over = drag.now - limit;
    if (Math.round(limit) !== month) show(limit,true);
    spin(motion.checked ? month : limit + over / (Math.abs(over) + 1.2),false);
  };
  dial.onpointerup = event => {
    if (!drag || !event.isPrimary) return;
    const coast = motion.checked || event.timeStamp - drag.time > 90 ? 0 : Math.sign(drag.velocity) * Math.min(1.9, Math.abs(drag.velocity * 115));
    const hit = document.elementFromPoint(event.clientX,event.clientY);
    const tapped = Math.abs(drag.now-drag.from) < .1 && months.includes(hit);
    choose(tapped ? months.indexOf(hit) : drag.now + coast,true);
    drag = null;
  };
  dial.onlostpointercapture = () => {
    if (drag) choose(month);
    drag = null;
  };
  choose(month);
  update();
  root.style.removeProperty("color-scheme");
  root.classList.remove("still");
  root.classList.add("ready");
})();
