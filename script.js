(() => {
  const one = (selector) => document.querySelector(selector), all = (selector) => [...document.querySelectorAll(selector)];
  const root = document.documentElement, motion = one("#motion"), theme = one("#theme"), seasons = all(".season"), links = all("nav a"), items = all(".files li");
  for (const [box, system, on, off] of [[motion, matchMedia("(prefers-reduced-motion: reduce)"), "off", "on"], [theme, matchMedia("(prefers-color-scheme: dark)"), "dark", "light"]]) {
    // Other works share this origin.
    const key = "fruitend:" + box.id;
    let chosen;
    try { chosen = localStorage[key]; } catch {}
    // A checked theme is the opposite of the system.
    const turned = () => box === theme && system.matches;
    const restore = () => { box.checked = (chosen ? chosen === on : system.matches) !== turned(); };
    restore();
    box.addEventListener("change", () => {
      chosen = box.checked !== turned() ? on : off;
      try { localStorage[key] = chosen; } catch {}
    });
    system.addEventListener("change", () => { restore(); wake(); });
  }

  const measure = () => {
    const loaded = performance.getEntriesByType("resource");
    const kb = (bytes) => (bytes / 1000).toLocaleString(root.lang, { maximumFractionDigits: 1 }) + " kB";
    const found = items.map((item, i) => i ? loaded.find((entry) => entry.name.endsWith("/" + item.querySelector("a").textContent)) : performance.getEntriesByType("navigation")[0]);
    if (!found.every((entry) => entry?.decodedBodySize)) return;
    const largest = Math.max(...found.map((entry) => entry.decodedBodySize));
    items.forEach((item, i) => {
      const size = found[i].decodedBodySize;
      item.style.setProperty("--share", Math.sqrt(size / largest));
      item.querySelector("b").textContent = kb(size);
    });
    // Safari reports 0 for some.
    one(".note").hidden = !loaded.every((entry) => entry.decodedBodySize);
    one(".note b").textContent = kb(loaded.reduce((sum, entry) => sum + (found.includes(entry) ? 0 : entry.decodedBodySize), 0));
  };
  addEventListener("load", () => new PerformanceObserver(measure).observe({ type: "resource", buffered: true }));

  addEventListener("online", () => all("img").forEach((image) => { if (!image.naturalWidth) image.src += ""; }));

  const FRAGMENT = `#version 300 es
precision highp float;
out vec4 colour;
uniform vec2 screen; uniform vec3 field, under, grain, state, touch[12]; uniform float time;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float cloud(vec2 p) { return noise(p) * .5 + noise(p * 2.1) * .27 + noise(p * 4.3) * .15 + noise(p * 9.) * .08; }
void main() {
  vec2 p = (gl_FragCoord.xy - .5 * screen) / max(screen.x, screen.y), c;
  float press = 0., skin = 0., seed = 0., lit = 0., fruit = state.x, light = .25 + .75 * smoothstep(.3, .7, noise(p * 2.6 + vec2(time, -time) * .05));
  for (int i = 0; i < 12; i++) press = max(press, touch[i].z * smoothstep(.085, .02, length(p - touch[i].xy)));
  vec2 axis = screen.y > screen.x ? vec2(0, 1) : vec2(1, 0), q = p - axis * state.y * .07 * tanh(dot(p, axis) * 9.) + .004 * sin(time * .35 + p.yx * 7.);
  if (fruit < .5) {
    // The rows turn around a tip far to the left.
    c = q + .9 * axis; if (screen.y > screen.x) c = c.yx;
    q = vec2(log(length(c)), atan(c.y, c.x)) * 14.4; q.y += .5 * mod(floor(q.x), 2.);
    c = fract(q) - .5; float turn = (hash(floor(q)) - .5) * .5, r = length(c), t;
    skin = smoothstep(.01, 0., r - .3) * smoothstep(0., .01, length(c - vec2(.04, -.055)) - .3);
    lit = smoothstep(.01, 0., r - .3) * smoothstep(0., .01, length(c - vec2(-.022, .03)) - .3);
    c = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * c; t = clamp((c.x + .13) / .3, 0., 1.);
    seed = smoothstep(.012, -.012, abs(c.y) - .2 * sqrt(t) * (1. - t)) * step(.02, t * (1. - t)) * (c.y > 0. ? 1. : .72);
  } else if (fruit < 1.5) {
    for (int i = 0; i < 3; i++) {
      q = q * mat2(.8, .6, -.6, .8) + .017; c = q * 34.; float h = hash(floor(c)), turn = h * 1.7 - float(i) * .64 + 3. * press;
      c = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * (fract(c) - .6 + .2 * h);
      skin = max(skin, smoothstep(.055, .02, abs(c.y + c.x * c.x * .5)) * smoothstep(.46, .2, abs(c.x)));
    }
  } else if (fruit < 2.5) {
    c = abs(fract(vec2(q.x + q.y, q.x - q.y) * 7.) - .5);
    skin = smoothstep(.44, .455, max(c.x, c.y) + .03 * noise(q * 42.)) + .7 * smoothstep(.075, .06, length(c));
  } else {
    c = q * mat2(.97, -.24, .24, .97) * vec2(1.1, 13.);
    skin = smoothstep(0., .03, cloud(c) - .62 + .2 * state.y) * (.5 + .5 * noise(c * vec2(3., 7.)));
  }
  colour = vec4(mix(field, under, clamp(skin * light + press * (fruit > 2.5 ? 1. : .3 + .4 * skin), 0., 1.) * state.z), 1);
  colour.rgb = mix(mix(colour.rgb, sqrt(field), .3 * lit * state.z), grain, seed * state.z);
}`;
  const cuts = CSS.supports("animation-timeline: view()");
  const canvas = document.createElement("canvas"), touches = [], wax = one(".blueberry .fruit"), other = one(".tool[hreflang]");
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  let place, scale = 1, asked = 0, drawn = 0, awake = 0, clock = 0, now = 0, unit = 1, view = [0, 1];

  const paint = () => {
    const style = getComputedStyle(seasons[now]), rgb = (text) => text.match(/[\d.]+/g).slice(0, 3).map((part) => part / 255);
    gl.uniform2f(place("screen"), canvas.width, canvas.height);
    gl.uniform3f(place("field"), ...rgb(style.backgroundColor));
    gl.uniform3f(place("under"), ...rgb(style.borderTopColor));
    gl.uniform3f(place("grain"), ...rgb(style.borderBottomColor));
    gl.uniform3f(place("state"), now, ...view);
    gl.uniform1f(place("time"), clock);
    gl.uniform3fv(place("touch"), Array.from({ length: 12 }, (_, i) => touches[i] ?? [0, 0, 0]).flat());
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  // The berry is turned by 14 degrees.
  const rub = () => {
    const { left, top, width, height } = wax.getBoundingClientRect(), middle = wax.offsetWidth / 2;
    wax.style.setProperty("--rub", touches.map(([x, y, life]) => {
      const right = innerWidth / 2 + x * unit - left - width / 2, down = innerHeight / 2 - y * unit - top - height / 2;
      return `radial-gradient(circle at ${middle + right * .97 - down * .24}px ${middle + right * .24 + down * .97}px, rgb(0 0 0 / ${life}) 3vmax, #0000 5vmax)`;
    }).join());
  };
  const frame = (time) => {
    asked = 0;
    // A half disc counts when it is full.
    const moves = !motion.checked, pinned = moves && cuts ? seasons[0].firstElementChild.offsetHeight : 0;
    const at = Math.max(0, seasons.findLastIndex((season) => season.getBoundingClientRect().top <= pinned + 1)), box = seasons[at].getBoundingClientRect();
    if (at !== now || !canvas.parentNode) {
      now = at;
      touches.length = 0;
      other.hash = seasons[at].id;
      links.forEach((link, i) => link.setAttribute("aria-current", i === at));
      if (place) seasons[at].firstElementChild.prepend(canvas);
    }
    if (!place || box.bottom < 0) return;
    const recent = time - awake < 300;
    if (moves || recent) ask();
    if (!recent && time - drawn < 30) return;
    const step = moves ? Math.min(100, time - drawn) / 1000 : 0, open = Math.min(1, Math.max(0, ((at && pinned) - box.top) / (box.height * .7)));
    clock += step;
    for (const touch of touches) touch[2] = Math.max(0, touch[2] - step / 3);
    drawn = time;
    if (at === 3) rub();
    // A new colour comes in flat.
    view = moves ? [open, at ? Math.min(1, open * 9) : 1] : [1, 1];
    paint();
  };
  const ask = () => { asked ||= requestAnimationFrame(frame); };
  const wake = () => { awake = performance.now(); ask(); };
  const resize = () => {
    const fit = Math.min(devicePixelRatio * scale, 1.5 * scale, Math.sqrt(2.1e6 / (innerWidth * innerHeight)));
    unit = Math.max(innerWidth, innerHeight);
    canvas.width = innerWidth * fit;
    canvas.height = innerHeight * fit;
    gl?.viewport(0, 0, canvas.width, canvas.height);
    wake();
  };
  const prepare = () => {
    const program = gl.createProgram(), places = {};
    [["VERTEX", "#version 300 es\nvoid main() { gl_Position = vec4(vec2(gl_VertexID % 2, gl_VertexID / 2) * 4. - 1., 0, 1); }"], ["FRAGMENT", FRAGMENT]].forEach(([kind, source]) => {
      const shader = gl.createShader(gl[kind + "_SHADER"]);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    place = (name) => places[name] ??= gl.getUniformLocation(program, name);
    // The first frame compiles.
    const [, cost] = [0, 1].map(() => {
      const from = performance.now();
      paint();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      return performance.now() - from;
    });
    if (cost > 45) place = undefined;
    scale = Math.min(1, Math.max(.5, Math.sqrt(9 / cost)));
    canvas.addEventListener("webglcontextlost", () => { place = undefined; canvas.remove(); });
  };
  resize();
  if (gl) prepare();
  resize();
  addEventListener("resize", resize);
  addEventListener("scroll", wake);
  addEventListener("pointermove", ({ clientX, clientY }) => {
    if (motion.checked) return;
    const x = (clientX - innerWidth / 2) / unit, y = (innerHeight / 2 - clientY) / unit;
    if (touches[0] && Math.hypot(touches[0][0] - x, touches[0][1] - y) < .02) touches[0][2] = 1;
    else touches.unshift([x, y, 1]), touches.splice(12);
    wake();
  });

  motion.addEventListener("change", () => {
    touches.length = 0;
    // The page changes its height, the fruit stays.
    if (scrollY) seasons[now].scrollIntoView({ behavior: "instant" });
    wake();
  });
  let turn;
  theme.addEventListener("change", () => {
    if (motion.checked || !document.startViewTransition) return wake();
    const next = theme.checked;
    theme.checked = !next;
    turn = document.startViewTransition(() => { theme.checked = next; if (place) paint(); });
  });
  addEventListener("pagereveal", ({ viewTransition }) => { turn = viewTransition; });
  // A changing page is a picture: a press lands on the root.
  addEventListener("click", async ({ target, clientX, clientY }) => {
    if (target !== root || !turn) return;
    turn.skipTransition();
    await turn.finished;
    document.elementFromPoint(clientX, clientY)?.closest("a, label")?.click();
  });
})();
