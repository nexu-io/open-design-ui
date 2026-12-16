export function mountPopoverPreview(root, signal) {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  let opened;
  let pinned = false;
  let closeTimer;
  const on = (target, type, handler, options = {}) => target.addEventListener(type, handler, {...options, signal});
  const hostFor = target => target?.closest?.('[data-popover-position]');

  function close() {
    clearTimeout(closeTimer);
    if (!opened) return;
    opened.querySelector('.popover-card').hidden = true;
    opened.querySelector('.popover-trigger').setAttribute('aria-expanded', 'false');
    opened = undefined;
    pinned = false;
  }

  function position() {
    if (!opened?.isConnected) return close();
    const trigger = opened.querySelector('.popover-trigger');
    const card = opened.querySelector('.popover-card');
    const anchor = trigger.getBoundingClientRect();
    const {width, height} = card.getBoundingClientRect();
    const viewportWidth = doc.documentElement.clientWidth;
    const viewportHeight = win.innerHeight;
    const margin = 8, gap = card.classList.contains('popover-card--hint') ? 12 : 8;
    const requested = opened.dataset.popoverPosition;
    let side = requested[0];
    const align = requested[1];
    const room = {t:anchor.top, b:viewportHeight-anchor.bottom, l:anchor.left, r:viewportWidth-anchor.right};
    const opposite = {t:'b', b:'t', l:'r', r:'l'};
    const needed = (side === 't' || side === 'b' ? height : width) + gap + margin;
    if (room[side] < needed && room[opposite[side]] > room[side]) side = opposite[side];
    let x, y;
    if (side === 't' || side === 'b') {
      x = align === 'l' ? anchor.left : align === 'r' ? anchor.right-width : anchor.left+(anchor.width-width)/2;
      y = side === 't' ? anchor.top-height-gap : anchor.bottom+gap;
    } else {
      x = side === 'l' ? anchor.left-width-gap : anchor.right+gap;
      y = align === 't' ? anchor.top : align === 'b' ? anchor.bottom-height : anchor.top+(anchor.height-height)/2;
    }
    x = Math.max(margin, Math.min(x, viewportWidth-width-margin));
    y = Math.max(margin, Math.min(y, viewportHeight-height-margin));
    card.style.left = x + 'px';
    card.style.top = y + 'px';
    card.dataset.side = side;
    card.style.setProperty('--arrow-x', Math.max(12, Math.min(width-12, anchor.left+anchor.width/2-x)) + 'px');
    card.style.setProperty('--arrow-y', Math.max(12, Math.min(height-12, anchor.top+anchor.height/2-y)) + 'px');
  }

  function open(host) {
    clearTimeout(closeTimer);
    if (opened !== host) close();
    opened = host;
    host.querySelector('.popover-card').hidden = false;
    host.querySelector('.popover-trigger').setAttribute('aria-expanded', 'true');
    position();
  }

  function scheduleClose(host) {
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      if (opened === host && !pinned && !host.matches(':hover') && !host.contains(doc.activeElement)) close();
    }, 140);
  }

  on(root, 'pointerover', event => {
    const host = hostFor(event.target);
    if (host && event.pointerType !== 'touch' && !host.contains(event.relatedTarget)) open(host);
  });
  on(root, 'pointerout', event => {
    const host = hostFor(event.target);
    if (host && !host.contains(event.relatedTarget)) scheduleClose(host);
  });
  on(root, 'focusin', event => {
    const host = hostFor(event.target);
    if (host) open(host);
  });
  on(root, 'focusout', event => {
    const host = hostFor(event.target);
    if (host && !host.contains(event.relatedTarget)) scheduleClose(host);
  });
  on(root, 'click', event => {
    const trigger = event.target.closest('.popover-trigger');
    if (trigger) {
      const host = hostFor(trigger);
      if (opened === host && pinned) close();
      else { open(host); pinned = true; }
    }
    if (event.target.closest('[data-popover-reset]')) close();
  });
  on(doc, 'pointerdown', event => {
    if (opened && !opened.contains(event.target)) close();
  });
  on(doc, 'keydown', event => {
    if (opened && event.key === 'Escape') { close(); event.preventDefault(); }
  });
  on(win, 'resize', () => { if (opened) position(); });
  on(doc, 'scroll', () => { if (opened) position(); }, {capture:true, passive:true});
  signal?.addEventListener('abort', close, {once:true});
  return close;
}
