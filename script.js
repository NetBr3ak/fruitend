(() => {
 const root = document.documentElement;
 const polish = root.lang === 'pl';
 const open = el => {
  if (!el.matches(':popover-open')) el.showPopover();
 };
 const close = el => {
  if (el.matches(':popover-open')) el.hidePopover();
 };
 const bar = document.querySelector('.bar');
 if ('ResizeObserver' in window) {
  new ResizeObserver(() => root.style.setProperty('--bar-h', `${bar.offsetHeight}px`)).observe(bar);
 }
 const motionBtn = document.getElementById('motion-toggle');
 if ('getEntriesByType' in performance) {
  const entries = performance.getEntriesByType('resource');
  const timing = file =>
   file === 'index.html'
    ? performance.getEntriesByType('navigation')[0]
    : entries.find(resource => new URL(resource.name).pathname.endsWith('/' + file));
  const sizes = new Map();
  const chips = document.querySelector('.chips');
  chips.querySelectorAll('li').forEach(li => {
   const entry = timing(li.textContent.trim());
   if (!entry?.decodedBodySize) return;
   for (const text of [
    `${(entry.decodedBodySize / 1000).toFixed(1)} kB`,
    `${Math.round(entry.responseEnd - entry.startTime)} ms`
   ]) {
    const cell = document.createElement('span');
    cell.textContent = text;
    li.append(cell);
   }
   sizes.set(li, entry.decodedBodySize);
  });
  const largest = Math.max(...sizes.values());
  sizes.forEach((size, li) => li.style.setProperty('--share', (size / largest).toFixed(3)));
  chips.classList.toggle('measured', sizes.size > 0);
  document.querySelector('.files-note').hidden = !sizes.size;
 }
 if (!('popover' in HTMLElement.prototype)) return;
 const probe = document.getElementById('probe');
 const halo = document.getElementById('probe-halo');
 const probeBtn = document.getElementById('probe-toggle');
 const probeTarget = probe.querySelector('.probe-target');
 const probeSelect = document.getElementById('probe-select');
 const probeBox = probe.querySelector('.probe-box');
 const probeLabel = probe.querySelector('.probe-label');
 const probeRules = probe.querySelector('.probe-rules');
 const targetPrompt = probeTarget.textContent;
 const boxPrompt = probeBox.textContent;
 probe.hidden = false;
 probeBtn.parentElement.hidden = false;
 probeBtn.hidden = false;
 let swatch;
 let inspecting = false;
 let inspected = null;
 let inspectable = [];
 let frame = 0;
 const linear = c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
 const luminance = ([r, g, b]) => 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
 function paint(color) {
  if (!swatch) {
   const pixel = document.createElement('canvas');
   pixel.width = 1;
   pixel.height = 1;
   swatch = pixel.getContext('2d', { willReadFrequently: true });
  }
  swatch.clearRect(0, 0, 1, 1);
  swatch.fillStyle = color;
  swatch.fillRect(0, 0, 1, 1);
  return [...swatch.getImageData(0, 0, 1, 1).data].map(channel => channel / 255);
 }
 function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
 }
 function groundOf(el) {
  let ground = null;
  for (let node = el; node; node = node.parentElement) {
   const style = getComputedStyle(node);
   if (style.opacity !== '1') return null;
   if (ground) continue;
   if (style.backgroundImage !== 'none') return null;
   for (const pseudo of [':before', ':after']) {
    const layer = getComputedStyle(node, pseudo);
    if (layer.content !== 'none' && layer.backgroundImage !== 'none') return null;
   }
   const color = paint(style.backgroundColor);
   if (color[3] > 0) {
    if (color[3] < 1) return null;
    ground = color;
   }
  }
  return ground;
 }
 function textContrast(el, style) {
  const ink = paint(style.color);
  const ground = groundOf(el);
  if (ink[3] < 1 || !ground) return polish ? 'kontrast tekstu na tym tle nie został obliczony' : 'text contrast not calculated for this background';
  return `${polish ? 'tekst' : 'text'} ${contrast(ink, ground).toFixed(2)}:1`;
 }
 const inContainer = rule => rule.constructor.name === 'CSSContainerRule';
 const live = rule =>
  rule.media
   ? matchMedia(rule.conditionText).matches
   : inContainer(rule) || rule.conditionText === undefined
     ? true
     : CSS.supports(rule.conditionText);
 const ruleText = rule =>
  rule.parentRule && inContainer(rule.parentRule)
   ? `@container ${rule.parentRule.conditionText} {\n${rule.cssText}\n}`
   : rule.cssText;
 const flatten = rules =>
  [...rules].flatMap(rule => (rule.cssRules ? (live(rule) ? [rule, ...flatten(rule.cssRules)] : []) : [rule]));
 function authoredRules(el) {
  return [...document.styleSheets]
   .flatMap(sheet => {
    try {
     return flatten(sheet.cssRules);
    } catch {
     return [];
    }
   })
   .filter(rule => {
    if (!rule.selectorText) return false;
    try {
     return el.matches(rule.selectorText);
    } catch {
     return false;
    }
   });
 }
 function place(rect) {
  halo.style.translate = `${rect.left}px ${rect.top}px`;
  halo.style.width = `${rect.width}px`;
  halo.style.height = `${rect.height}px`;
  halo.hidden = false;
 }
 let needsDescription = false;
 function track() {
  if (!inspected) return;
  if (frame) return;
  frame = requestAnimationFrame(() => {
   frame = 0;
   if (needsDescription) describe(inspected);
   else place(inspected.getBoundingClientRect());
   needsDescription = false;
  });
 }
 function refresh() {
  needsDescription = true;
  track();
 }
 function describe(el) {
  const style = getComputedStyle(el);
  const rect = el.getBoundingClientRect();
  const matched = authoredRules(el);
  place(rect);
  probeTarget.textContent = el.tagName.toLowerCase() + [...el.classList].map(name => '.' + name).join('');
  probeBox.textContent = [
   `${Math.round(rect.width)} x ${Math.round(rect.height)} px`,
   `padding ${style.padding}`,
   `radius ${style.borderRadius}`,
   style.display.includes('flex') || style.display.includes('grid') ? `gap ${style.gap}` : null,
   textContrast(el, style)
  ]
   .filter(Boolean)
   .join('  |  ');
  probeLabel.hidden = false;
  probeRules.textContent = matched.length
   ? matched
      .slice(-6)
      .map(rule => ruleText(rule).slice(0, 320))
      .join('\n\n')
   : probeRules.dataset.unavailable;
 }
 function populateElements() {
  inspectable = [...document.querySelectorAll('*')].filter(el =>
   !probe.contains(el) && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden'
  );
  probeSelect.replaceChildren(probeSelect.options[0]);
  inspectable.forEach((el, index) => {
   const name = el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + [...el.classList].map(value => '.' + value).join('');
   const description = (el.getAttribute('alt') || el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 60);
   probeSelect.add(new Option(description ? `${name}: ${description}` : name, String(index + 1)));
  });
  probeSelect.value = '';
 }
 probeSelect.addEventListener('change', () => {
  const el = inspectable[Number(probeSelect.value) - 1];
  if (!el) return;
  inspected = el;
  describe(el);
  const target = el.getBoundingClientRect();
  const panel = probe.getBoundingClientRect();
  const top = bar.getBoundingClientRect().bottom + 10;
  const bottom = target.right > panel.left && target.left < panel.right ? panel.top - 10 : innerHeight - 10;
  if (target.top < top || target.bottom > bottom) {
   const center = Math.max(top, (top + bottom - target.height) / 2);
   window.scrollBy({ top: target.top - center, behavior: 'instant' });
  }
  track();
 });
 function look(event) {
  if (event.type === 'pointermove' && event.pointerType === 'touch') return;
  const el = event.target;
  if (!(el instanceof Element) || probe.contains(el)) return;
  if (el === inspected) return;
  inspected = el;
  const index = inspectable.indexOf(el);
  probeSelect.value = index < 0 ? '' : String(index + 1);
  refresh();
 }
 function setInspecting(on, keyboard = false) {
  inspecting = on;
  motionBtn.disabled = on;
  probeBtn.setAttribute('aria-pressed', String(on));
  const bind = on ? 'addEventListener' : 'removeEventListener';
  document[bind]('pointermove', look);
  document[bind]('pointerdown', look);
  document[bind]('focusin', look);
  document[bind]('scroll', track, { passive: true });
  window[bind]('resize', refresh);
  if (!on) {
   cancelAnimationFrame(frame);
   frame = 0;
   close(probe);
   probe.scrollTop = 0;
   halo.hidden = true;
   inspected = null;
   return;
  }
  populateElements();
  probeTarget.textContent = targetPrompt;
  probeBox.textContent = boxPrompt;
  probeLabel.hidden = true;
  probeRules.textContent = '';
  open(probe);
  if (keyboard) probeSelect.focus({ preventScroll: true });
 }
 probeBtn.addEventListener('click', event => setInspecting(!inspecting, event.detail === 0));
 probe.querySelector('.probe-close').addEventListener('click', () => {
  setInspecting(false);
  probeBtn.focus();
 });
 addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !inspecting) return;
  const returnFocus = probe.contains(document.activeElement) || document.activeElement === document.body;
  setInspecting(false);
  if (returnFocus) probeBtn.focus();
 });
})();
