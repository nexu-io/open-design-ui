// Static templates and live examples share this menu surface.
export function dropdownPopup(id, items, {labelId, label, listbox=false, classes='', hidden=true}={}) {
  const name = labelId ? `aria-labelledby="${labelId}"` : `aria-label="${label}"`;
  return `<div class="dropdown-popup ${classes}" id="${id}" role="${listbox?'listbox':'menu'}" ${name}${hidden?' hidden':''}>${items}</div>`;
}

export function mountDropdownPreview(root, signal) {
  const doc = root.ownerDocument ?? root;
  const on = (target, type, handler) => target.addEventListener(type, handler, {signal});
  let opened;
  let tracking;
  // Keep the actual menu in its component tree while escaping clipped preview cards.
  function positionChoice({popup,trigger}) {
    const bounds = trigger.getBoundingClientRect();
    const viewport = trigger.ownerDocument.documentElement;
    const below = viewport.clientHeight - bounds.bottom - 12;
    const above = bounds.top - 12;
    popup.style.minWidth = Math.max(128,bounds.width) + 'px';
    popup.style.maxHeight = Math.min(320,Math.max(above,below)) + 'px';
    const flip = below < popup.offsetHeight && above > below;
    popup.style.left = Math.max(4,Math.min(bounds.left,viewport.clientWidth-popup.offsetWidth-4)) + 'px';
    popup.style.top = (flip ? bounds.top-popup.offsetHeight-4 : bounds.bottom+4) + 'px';
  }

  let hoverTimer;

  function closeMenu(restoreFocus = false) {
    clearTimeout(hoverTimer);
    if (!opened) return;
    const {popup, trigger} = opened;
    opened = undefined;
    trigger.setAttribute('aria-expanded', 'false');
    if (restoreFocus) trigger.focus();
    tracking?.abort();
    if (popup.hasAttribute('popover') && popup.isConnected) popup.hidePopover();
    popup.hidden = true;
  }

  function openMenu(entry, focusIndex) {
    clearTimeout(hoverTimer);
    if (opened !== entry) closeMenu();
    opened = entry;
    const {host,popup} = entry;
    popup.hidden = false;
    if (host.hasAttribute('data-floating') && popup.showPopover) {
      popup.popover = 'manual';
      popup.showPopover();
      const update = () => host.isConnected ? positionChoice(entry) : closeMenu();
      update();
      tracking?.abort();
      tracking = new AbortController();
      const view = host.ownerDocument.defaultView;
      for (const type of ['resize','scroll']) view.addEventListener(type,update,{capture:true,signal:tracking.signal});
    }
    entry.trigger.setAttribute('aria-expanded', 'true');
    if (focusIndex !== undefined) {
      const item = entry.items.at(focusIndex);
      item.focus({preventScroll:true});
      if (popup.scrollHeight > popup.clientHeight) popup.scrollTop = item.offsetTop - popup.clientHeight/2;
    }
  }

  for (const host of root.querySelectorAll('[data-dropdown]')) {
    const trigger = host.querySelector('.dropdown-trigger');
    const popup = host.querySelector('.dropdown-popup');
    const items = [...popup.querySelectorAll('button:not(:disabled)')];
    const entry = {host, trigger, popup, items};
    const status = host.closest('.dropdown-demo')?.querySelector('.dropdown-status');
    const mode = host.dataset.dropdown;
    const primary = host.querySelector('[data-dropdown-primary]');
    const placementTarget = host.dataset.dropdownSelects
      ? doc.getElementById(host.dataset.dropdownSelects)?.closest('[data-dropdown]')
      : null;

    if (host.hasAttribute('data-choice')) {
      const name = trigger.getAttribute('aria-label');
      const initial = host.dataset.value;
      host.setChoice = value => {
        const item = items.find(option => option.value === value);
        if (!item) return;
        host.dataset.value = value;
        const label = trigger.querySelector('[data-dropdown-value-label]');
        if (label) label.textContent = item.querySelector('span').textContent;
        for (const option of items) option.setAttribute('aria-checked', String(option === item));
        trigger.setAttribute('aria-label', name + ' ' + item.querySelector('span').textContent);
      };
      host.setChoice(initial);
      const form = host.closest('form');
      if (form) on(form,'reset',()=>host.setChoice(initial));
    }
    on(trigger, 'click', event => {
      if (mode === 'contextmenu' && event.detail > 0 && (event.pointerType || 'mouse') === 'mouse') return;
      if (opened === entry) closeMenu();
      else openMenu(entry, Math.max(0, items.findIndex(item => item.getAttribute('aria-checked') === 'true')));
    });

    if (mode === 'hover') {
      on(host, 'pointerenter', event => {
        if (event.pointerType !== 'touch') openMenu(entry);
      });
      on(host, 'pointerleave', () => {
        if (opened !== entry) return;
        hoverTimer = setTimeout(() => {
          if (opened === entry && !popup.contains(doc.activeElement)) closeMenu();
        }, 160);
      });
    }

    if (mode === 'contextmenu') {
      on(trigger, 'contextmenu', event => {
        event.preventDefault();
        openMenu(entry, 0);
      });
    }

    on(host, 'keydown', event => {
      if (event.key === 'Escape' && opened === entry) {
        event.preventDefault();
        closeMenu(true);
      } else if (event.target === trigger && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
        event.preventDefault();
        openMenu(entry, event.key === 'ArrowUp' ? -1 : 0);
      } else if (popup.contains(event.target) && ['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
        event.preventDefault();
        const current = items.indexOf(doc.activeElement);
        const next = {ArrowDown:(current + 1) % items.length, ArrowUp:(current - 1 + items.length) % items.length, Home:0, End:-1};
        items.at(next[event.key]).focus();
      }
    });

    // Safari does not always focus buttons on a pointer click.
    on(popup,'mousedown',event=>event.preventDefault());
    on(host, 'focusout', event => {
      if (opened === entry && !host.contains(event.relatedTarget)) closeMenu();
    });

    for (const item of items) {
      on(item, 'click', () => {
        if (item.getAttribute('role') === 'menuitemradio') {
          if (placementTarget) placementTarget.dataset.position = item.dataset.placementOption;
          if (host.setChoice) host.setChoice(item.value);
          else {
            trigger.querySelector('[data-dropdown-value-label]').textContent = item.querySelector('span').textContent;
            for (const option of items) option.setAttribute('aria-checked', String(option === item));
          }
          host.dispatchEvent(new CustomEvent('dropdown-change', {detail:item.value,bubbles:true}));
        } else if (status) {
          status.value = '已选择「' + item.textContent.trim() + '」';
        }
        closeMenu(true);
      });
    }
    if (primary) on(primary, 'click', () => {
      status.value = '已选择「' + primary.textContent.trim() + '」';
    });
  }

  on(doc, 'pointerdown', event => {
    if (opened && !opened.host.contains(event.target)) closeMenu();
  });
  signal?.addEventListener('abort', () => closeMenu(), {once:true});
}
