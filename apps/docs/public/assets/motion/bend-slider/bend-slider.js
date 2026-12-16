// Bend Slider · OpenDesign. Pointer and keyboard share one clamped value.
export function mountBendSlider(root, { min = 0, max = 60, step = 1, value = 44, unit = 'seats' } = {}) {
  if (!(max > min && step > 0)) throw new RangeError('Use max > min and step > 0.');
  const life = new AbortController(), { signal } = life;
  const svg = root.querySelector('svg'), line = root.querySelector('.bend-line');
  const ticks = root.querySelector('.bend-ticks');
  const thumb = root.querySelector('[role=slider]'), readout = root.querySelector('.bend-readout');
  const number = root.querySelector('.bend-value');
  root.querySelector('.bend-unit').textContent = unit;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 600, current, center = 0, lift = 0, liftVelocity = 0;
  let pointer = null, offset = 0, focused = false, frame = 0, previous = 0, disposed = false;
  const base = 92, pad = 28;
  const clamp = n => Math.min(max, Math.max(min, n));
  const snap = n => Number(clamp(min + Math.round((n - min) / step) * step).toFixed(6));
  const position = () => pad + (current - min) / (max - min) * (width - pad * 2);
  const active = () => focused || pointer !== null;
  const ns = 'http://www.w3.org/2000/svg';
  const marks = [];
  for (let i = 0; i <= 60; i++) {
    const g = document.createElementNS(ns, 'g'), tick = document.createElementNS(ns, 'line');
    tick.setAttribute('y1', '-16'); tick.setAttribute('y2', i % 10 === 0 ? '-25' : '-21');
    g.append(tick);
    if (i % 10 === 0) {
      const label = document.createElementNS(ns, 'text');
      label.setAttribute('y', '-35'); label.setAttribute('text-anchor', 'middle');
      label.textContent = String(Number((min + (max - min) * i / 60).toFixed(2)));
      g.append(label);
    }
    ticks.append(g); marks.push(g);
  }
  function draw() {
    const sigma = Math.min(34, (width - pad * 2) / 10);
    // Zero displacement at both endpoints keeps the ruler anchored.
    const bump = x => {
      const peak = Math.exp(-0.5 * ((x - center) / sigma) ** 2);
      const left = Math.exp(-0.5 * ((pad - center) / sigma) ** 2);
      const right = Math.exp(-0.5 * ((width - pad - center) / sigma) ** 2);
      const t = (x - pad) / (width - pad * 2);
      return Math.max(0, peak - left * (1 - t) - right * t) * 29 * lift;
    };
    let d = '';
    for (let i = 0; i <= 160; i++) {
      const x = pad + (width - pad * 2) * i / 160;
      d += `${i ? 'L' : 'M'}${x.toFixed(2)},${(base - bump(x)).toFixed(2)} `;
    }
    line.setAttribute('d', d);
    marks.forEach((mark, i) => {
      const x = pad + (width - pad * 2) * i / 60;
      mark.setAttribute('transform', `translate(${x},${base - bump(x) * .75})`);
      mark.style.opacity = String(.45 + .55 * lift * Math.exp(-.5 * ((x - center) / sigma) ** 2));
    });
    const x = position(), y = base + 35 - lift * 25;
    thumb.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`;
    // Keep the label within the viewport at the first and last values.
    readout.style.left = `${Math.max(55, Math.min(width - 55, x))}px`;
    readout.style.top = `${y + 34}px`;
    readout.style.opacity = String(.45 + lift * .55);
    root.dataset.active = String(active());
  }
  function animate(time) {
    frame = 0;
    if (disposed) return;
    const dt = Math.min((time - previous) / 1000 || 1 / 60, 1 / 30); previous = time;
    const target = active() ? 1 : 0;
    // Keep the crest aligned with the handle; only the vertical bend springs.
    center = position();
    if (reduced.matches) { lift = target; liftVelocity = 0; }
    else {
      liftVelocity += ((target - lift) * 210 - liftVelocity * 23) * dt;
      lift = Math.min(1.06, Math.max(0, lift + liftVelocity * dt));
    }
    draw();
    if (Math.abs(target - lift) > .001 || Math.abs(liftVelocity) > .001) frame = requestAnimationFrame(animate);
    else { center = position(); lift = target; draw(); }
  }
  function wake() { if (!frame && !disposed) { previous = 0; frame = requestAnimationFrame(animate); } }
  function setValue(next, notify = true) {
    const n = snap(next); if (!Number.isFinite(n)) return;
    const changed = n !== current; current = n;
    thumb.setAttribute('aria-valuenow', String(current));
    thumb.setAttribute('aria-valuetext', `${current} ${unit}`);
    number.textContent = String(current); wake();
    if (changed && notify) root.dispatchEvent(new CustomEvent('bend-input', { detail: { value: current }, bubbles: true }));
  }
  function commit() { root.dispatchEvent(new CustomEvent('bend-change', { detail: { value: current }, bubbles: true })); }
  function fromPointer(event) {
    const x = event.clientX - root.getBoundingClientRect().left - offset;
    setValue(min + (x - pad) / (width - pad * 2) * (max - min));
  }
  root.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0 || pointer !== null) return;
    event.preventDefault(); pointer = event.pointerId;
    offset = thumb.contains(event.target) ? event.clientX - root.getBoundingClientRect().left - position() : 0;
    root.setPointerCapture(pointer); thumb.focus({ preventScroll: true }); focused = true;
    fromPointer(event); wake();
  }, { signal });
  root.addEventListener('pointermove', event => { if (event.pointerId === pointer) fromPointer(event); }, { signal });
  function finish(event) {
    if (event.pointerId !== pointer) return;
    const id = pointer; pointer = null;
    if (root.hasPointerCapture(id)) root.releasePointerCapture(id);
    wake(); commit();
  }
  root.addEventListener('pointerup', finish, { signal });
  root.addEventListener('pointercancel', finish, { signal });
  root.addEventListener('lostpointercapture', finish, { signal });
  thumb.addEventListener('focus', () => { focused = true; wake(); }, { signal });
  thumb.addEventListener('blur', () => { focused = false; wake(); }, { signal });
  thumb.addEventListener('keydown', event => {
    const keys = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10 };
    if (!(event.key in keys) && event.key !== 'Home' && event.key !== 'End') return;
    event.preventDefault(); focused = true;
    setValue(event.key === 'Home' ? min : event.key === 'End' ? max : current + keys[event.key]); commit(); wake();
  }, { signal });
  reduced.addEventListener('change', wake, { signal });
  thumb.setAttribute('aria-valuemin', String(min)); thumb.setAttribute('aria-valuemax', String(max));
  setValue(value, false);
  const observer = new ResizeObserver(() => {
    width = Math.max(160, root.clientWidth); svg.setAttribute('viewBox', `0 0 ${width} 220`);
    center = position(); draw();
  });
  observer.observe(root);
  center = position(); draw();
  return { get value() { return current; }, setValue, destroy() { disposed = true; life.abort(); observer.disconnect(); cancelAnimationFrame(frame); ticks.replaceChildren(); } };
}
