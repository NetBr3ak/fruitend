(() => {
  const one = (selector) => document.querySelector(selector), all = (selector) => [...document.querySelectorAll(selector)];
  const root = document.documentElement, motion = one("#motion"), theme = one("#theme"), seasons = all(".season"), links = all("nav a"), items = all(".files li");
  for (const box of [motion, theme]) {
    let kept;
    try { kept = localStorage[box.id]; } catch {}
    box.checked = kept ? kept === "1" : box === motion && matchMedia("(prefers-reduced-motion: reduce)").matches;
    box.addEventListener("change", () => { try { localStorage[box.id] = +box.checked; } catch {} });
  }
  root.dataset.ready = "";

  const measure = () => {
    const loaded = performance.getEntriesByType("resource");
    const kb = (bytes, digits) => (bytes / 1000).toLocaleString(root.lang, { minimumFractionDigits: digits, maximumFractionDigits: digits }) + " kB";
    const found = items.map((item, i) => i ? loaded.find((entry) => entry.name.endsWith("/" + item.querySelector("a").textContent)) : performance.getEntriesByType("navigation")[0]);
    if (!found.every((entry) => entry?.decodedBodySize)) return;
    const largest = Math.max(...found.map((entry) => entry.decodedBodySize));
    items.forEach((item, i) => {
      const { decodedBodySize: size, responseEnd, startTime } = found[i];
      // The area of the half disc follows the size.
      item.style.setProperty("--share", Math.sqrt(size / largest));
      item.querySelector("b").textContent = kb(size, 1);
      item.querySelector("span").textContent = Math.round(responseEnd - startTime) + " ms";
    });
    one(".note b").textContent = kb(loaded.reduce((sum, entry) => sum + (found.includes(entry) ? 0 : entry.decodedBodySize), 0), 0);
    one(".note").hidden = false;
  };
  addEventListener("load", () => new PerformanceObserver(measure).observe({ type: "resource", buffered: true }));

  // The skin of the fruit on the screen, drawn in its own two colours behind the slices.
  const FRAGMENT = `#version 300 es
precision highp float;
out vec4 colour;
uniform vec2 screen; uniform vec3 field, under, state, touch[12]; uniform float time;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y);
}
float cloud(vec2 p) { return noise(p) * .5 + noise(p * 2.1) * .27 + noise(p * 4.3) * .15 + noise(p * 9.) * .08; }
void main() {
  vec2 p = (gl_FragCoord.xy - .5 * screen) / max(screen.x, screen.y), c;
  float press = 0., skin = 0., fruit = state.x, light = .25 + .75 * smoothstep(.3, .7, noise(p * 2.6 + vec2(time, -time) * .05));
  for (int i = 0; i < 12; i++) press = max(press, touch[i].z * smoothstep(.085, .02, length(p - touch[i].xy) + .03 * noise(p * 40.)));
  // The skin parts where the knife opens the fruit.
  vec2 axis = screen.y > screen.x ? vec2(0, 1) : vec2(1, 0), q = p - axis * state.y * .07 * tanh(dot(p, axis) * 9.) + .004 * sin(time * .35 + p.yx * 7.);
  if (fruit < .5) {
    q = q * mat2(.96, .28, -.28, .96) * 15.; q.y *= .86; q.x += .5 * mod(floor(q.y), 2.);
    c = fract(q) - .5 + .12 * (hash(floor(q)) - .5);
    skin = smoothstep(.4, .16, length(c)) * (.62 - .77 * (c.x - c.y)) * smoothstep(.085, .115, length(c * vec2(1.7, 1)));
  } else if (fruit < 1.5) {
    for (int i = 0; i < 3; i++) {
      q = q * mat2(.8, .6, -.6, .8) + .017; c = q * 34.; float h = hash(floor(c)), turn = h * 1.7 - float(i) * .64 + 3. * press;
      c = mat2(cos(turn), sin(turn), -sin(turn), cos(turn)) * (fract(c) - .6 + .2 * h);
      skin = max(skin, smoothstep(.055, .02, abs(c.y + c.x * c.x * .5)) * smoothstep(.46, .2, abs(c.x)));
    }
  } else if (fruit < 2.5) {
    c = abs(fract(vec2(q.x + q.y, q.x - q.y) * 7.) - .5);
    skin = smoothstep(.36, .5, max(c.x, c.y) + .05 * noise(q * 42.)) + .55 * smoothstep(.16, 0., length(c));
  } else skin = smoothstep(.42, .72, cloud(q * 5. + 1.5 * cloud(q * 3. + time * .02))) * .75;
  colour = vec4(mix(field, under, clamp(skin * light + press * (fruit > 2.5 ? 1. : .3 + .4 * skin), 0., 1.) * state.z), 1);
}`;
  const canvas = document.createElement("canvas"), touches = [];
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  let place, scale = 1, asked = 0, drawn = 0, awake = 0, clock = 0, now = 0, view = [0, 1];

  const paint = () => {
    const style = getComputedStyle(seasons[now]), rgb = (text) => text.match(/[\d.]+/g).slice(0, 3).map((part) => part / 255);
    gl.uniform2f(place("screen"), canvas.width, canvas.height);
    gl.uniform3f(place("field"), ...rgb(style.backgroundColor));
    gl.uniform3f(place("under"), ...rgb(style.borderTopColor));
    gl.uniform3f(place("state"), now, ...view);
    gl.uniform1f(place("time"), clock);
    gl.uniform3fv(place("touch"), Array.from({ length: 12 }, (_, i) => touches[i] ?? [0, 0, 0]).flat());
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  // Finds the fruit on the screen and how far it is open, then draws: 30 frames a second at rest, every frame after a wake.
  const frame = (time) => {
    asked = 0;
    const at = Math.max(0, seasons.findLastIndex((season) => season.getBoundingClientRect().top <= 1)), box = seasons[at].getBoundingClientRect();
    if (at !== now || !canvas.parentNode) {
      now = at;
      touches.length = 0;
      links.forEach((link, i) => link.setAttribute("aria-current", i === at));
      if (place) seasons[at].firstElementChild.prepend(canvas);
    }
    if (!place || document.hidden || box.bottom < 0) return;
    const moves = !motion.checked, recent = time - awake < 300;
    if (moves || recent) ask();
    if (!recent && time - drawn < 30) return;
    const step = moves ? Math.min(100, time - drawn) / 1000 : 0, open = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight)));
    clock += step;
    for (const touch of touches) touch[2] = Math.max(0, touch[2] - step / 3);
    drawn = time;
    // A new colour comes in flat, so its half disc and its screen meet without a seam.
    view = moves ? [open, at ? Math.min(1, open * 9) : 1] : [1, 1];
    paint();
  };
  const ask = () => { asked ||= requestAnimationFrame(frame); };
  const wake = () => { awake = performance.now(); ask(); };
  const resize = () => {
    const density = Math.min(devicePixelRatio, 1.5) * scale, fit = density * Math.min(1, Math.sqrt(2.1e6 / (innerWidth * innerHeight)) / density);
    canvas.width = innerWidth * fit;
    canvas.height = innerHeight * fit;
    gl?.viewport(0, 0, canvas.width, canvas.height);
    wake();
  };
  const prepare = () => {
    const program = gl.createProgram(), places = {};
    [["VERTEX", "#version 300 es\nin vec2 corner; void main() { gl_Position = vec4(corner, 0, 1); }"], ["FRAGMENT", FRAGMENT]].forEach(([kind, source]) => {
      const shader = gl.createShader(gl[kind + "_SHADER"]);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    place = (name) => places[name] ??= gl.getUniformLocation(program, name);
    // The first frame also prepares the program, so the second one counts.
    let from;
    for (let i = 0; i < 2; i++) {
      from = performance.now();
      paint();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    }
    const cost = performance.now() - from;
    if (cost > 45) place = undefined;
    scale = Math.min(1, Math.max(.5, Math.sqrt(9 / cost)));
    canvas.addEventListener("webglcontextlost", () => { place = undefined; canvas.remove(); });
  };
  resize();
  if (gl) prepare();
  resize();
  addEventListener("resize", resize);
  addEventListener("scroll", wake, { passive: true });
  document.addEventListener("visibilitychange", wake);
  addEventListener("pointermove", ({ clientX, clientY }) => {
    const unit = Math.max(innerWidth, innerHeight), x = (clientX - innerWidth / 2) / unit, y = (innerHeight / 2 - clientY) / unit;
    if (touches[0] && Math.hypot(touches[0][0] - x, touches[0][1] - y) < .02) touches[0][2] = 1;
    else touches.unshift([x, y, 1]), touches.splice(12);
    wake();
  }, { passive: true });

  motion.addEventListener("change", () => {
    // The page changes its height: the same fruit stays on the screen.
    if (scrollY) seasons[now].scrollIntoView({ behavior: "instant" });
    wake();
  });
  theme.addEventListener("change", () => {
    if (motion.checked || !document.startViewTransition) return wake();
    const chosen = theme.checked;
    theme.checked = !chosen;
    document.startViewTransition(() => { theme.checked = chosen; if (place) paint(); });
  });
})();
