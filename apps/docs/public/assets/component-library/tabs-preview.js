import {mountDropdownPreview} from './dropdown-preview.js';
export function mountTabsPreview(root, signal) {
  const originals = new WeakMap();
  const owned = (widget, selector) => [...widget.querySelectorAll(selector)].filter(el => el.closest('.od-tabs') === widget);
  const tabs = widget => owned(widget, '[role="tab"]');
  const updateEdges = list => {
    const widget = list.closest('.od-tabs[data-scrollable]');
    if (!widget) return;
    const vertical = ['left','right'].includes(widget.dataset.position);
    const position = vertical ? list.scrollTop : list.scrollLeft;
    const maximum = vertical ? list.scrollHeight - list.clientHeight : list.scrollWidth - list.clientWidth;
    widget.toggleAttribute('data-overflow-start', position > 1);
    widget.toggleAttribute('data-overflow-end', position < maximum - 1);
    const header = list.parentElement;
    // Measure the list itself so the effect never covers the arrow controls.
    for (const [name, value] of Object.entries({left:list.offsetLeft, top:list.offsetTop, width:list.offsetWidth, height:list.offsetHeight})) {
      header.style.setProperty('--tab-edge-' + name, value + 'px');
    }
  };
  const edgeObserver = new ResizeObserver(entries => entries.forEach(entry => updateEdges(entry.target)));
  signal?.addEventListener('abort', () => edgeObserver.disconnect(), {once:true});
  const panelFor = (widget, tab) => owned(widget, '[role="tabpanel"]').find(panel => panel.id === tab.getAttribute('aria-controls'));
  const align = (widget, tab) => {
    const list = owned(widget, '[role="tablist"]')[0];
    const vertical = ['left','right'].includes(widget.dataset.position);
    const item = tab.closest('.od-tab-item');
    const start = vertical ? item.offsetTop : item.offsetLeft;
    const size = vertical ? item.offsetHeight : item.offsetWidth;
    const viewport = vertical ? list.clientHeight : list.clientWidth;
    const current = vertical ? list.scrollTop : list.scrollLeft;
    const mode = widget.dataset.align || 'auto';
    const next = mode === 'start' ? start : mode === 'end' ? start + size - viewport : mode === 'center' ? start + (size - viewport) / 2
      : start < current ? start : start + size > current + viewport ? start + size - viewport : current;
    list.scrollTo(vertical ? {top:next} : {left:next});
  };
  const select = (widget, tab, focus = false) => {
    if (!tab || tab.disabled) return;
    tabs(widget).forEach(item => {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      const panel = panelFor(widget, item);
      if (panel) panel.hidden = !active;
    });
    if (focus) tab.focus({preventScroll:true});
    align(widget, tab);
    const demo = widget.closest('.od-tabs-example');
    const control = demo?.querySelector('[data-tabs-control="active"]');
    if (control) control.setChoice(tab.dataset.key);
  };
  const selectType = (control, focus = false) => {
    const demo = control.closest('.od-tabs-example');
    const widget = demo.querySelector('.od-tabs');
    demo.querySelectorAll('[data-tabs-type]').forEach(item => {
      const selected = item === control;
      item.setAttribute('aria-selected', String(selected));
      item.tabIndex = selected ? 0 : -1;
    });
    widget.dataset.type = control.dataset.tabsType;
    widget.setAttribute('aria-labelledby', control.id);
    if (focus) control.focus();
  };
  let menus;
  signal?.addEventListener('abort',()=>menus?.abort(),{once:true});
  const setup = () => {
    menus?.abort();
    menus = new AbortController();
    root.querySelectorAll('.od-tabs-example').forEach(demo => {
      if (!originals.has(demo)) originals.set(demo, demo.innerHTML);
      if (demo.querySelector('[data-choice]')) mountDropdownPreview(demo,menus.signal);
    });
    edgeObserver.disconnect();
    root.querySelectorAll('.od-tabs[data-scrollable] > .od-tabs-header > .od-tabs-list').forEach(list => {
      updateEdges(list);
      edgeObserver.observe(list);
    });
  };
  setup();
  const options = signal ? {signal} : undefined;
  root.addEventListener('scroll', event => {
    if (event.target.matches?.('.od-tabs-list')) updateEdges(event.target);
  }, {capture:true, passive:true, ...options});
  root.addEventListener('click', event => {
    const reset = event.target.closest('[data-tabs-reset]');
    if (reset) {
      const demo = root.querySelector('#' + reset.dataset.tabsReset);
      if (demo && originals.has(demo)) demo.innerHTML = originals.get(demo);
      setup();
      return;
    }
    const typeControl = event.target.closest('[data-tabs-type]');
    if (typeControl) { selectType(typeControl); return; }
    const widget = event.target.closest('.od-tabs');
    if (!widget || !root.contains(widget)) return;
    const tab = event.target.closest('[role="tab"]');
    if (tab) { select(widget, tab); return; }
    const remove = event.target.closest('[data-tabs-remove]');
    if (remove) {
      const item = remove.closest('.od-tab-item');
      const removed = item.querySelector('[role="tab"]');
      const all = tabs(widget), index = all.indexOf(removed);
      const active = removed.getAttribute('aria-selected') === 'true';
      panelFor(widget, removed)?.remove(); item.remove();
      const remaining = tabs(widget);
      if (active && remaining.length) select(widget, remaining[Math.min(index,remaining.length-1)], true);
      widget.querySelector('.od-tabs-empty').hidden = remaining.length !== 0;
      return;
    }
    if (event.target.closest('[data-tabs-add]')) {
      const n = Number(widget.dataset.next || 4); widget.dataset.next = String(n+1);
      const key = widget.id + '-new-' + n;
      const item = document.createElement('span'); item.className = 'od-tab-item';
      item.innerHTML = '<button type="button" role="tab" id="'+key+'" data-key="'+n+'" aria-controls="'+key+'-panel" aria-selected="false" tabindex="-1">Tab '+n+'</button><button type="button" data-tabs-remove aria-label="关闭 Tab '+n+'">×</button>';
      owned(widget, '[role="tablist"]')[0].append(item);
      const panel = document.createElement('section'); panel.id = key + '-panel'; panel.setAttribute('role','tabpanel'); panel.setAttribute('aria-labelledby',key); panel.tabIndex = 0; panel.textContent = '标签 ' + n + ' 的内容';
      widget.querySelector('.od-tabs-body').append(panel);
      widget.querySelector('.od-tabs-empty').hidden = true;
      select(widget, item.querySelector('[role="tab"]'), true);
    }
    const scroll = event.target.closest('[data-tabs-scroll]');
    if (scroll) {
      const list = owned(widget, '[role="tablist"]')[0];
      const vertical = ['left','right'].includes(widget.dataset.position);
      list.scrollBy(vertical ? {top:Number(scroll.dataset.tabsScroll)*120} : {left:Number(scroll.dataset.tabsScroll)*200});
    }
    if (event.target.closest('[data-tabs-extra]')) {
      const all = tabs(widget).filter(t=>!t.disabled);
      select(widget, all[(all.findIndex(t=>t.getAttribute('aria-selected')==='true')+1)%all.length]);
    }
  }, options);
  root.addEventListener('keydown', event => {
    const typeControl = event.target.closest('[data-tabs-type]');
    if (typeControl && ['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) {
      event.preventDefault();
      const all = [...typeControl.parentElement.querySelectorAll('[data-tabs-type]')];
      const index = all.indexOf(typeControl);
      const next = event.key === 'Home' ? 0 : event.key === 'End' ? all.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + all.length) % all.length;
      selectType(all[next], true);
      return;
    }
    const tab = event.target.closest('.od-tabs [role="tab"]');
    if (!tab || tab.disabled) return;
    const widget = tab.closest('.od-tabs');
    if (event.altKey && widget.hasAttribute('data-draggable') && ['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault(); const item = tab.closest('.od-tab-item');
      if (event.key === 'ArrowLeft' && item.previousElementSibling) item.parentNode.insertBefore(item,item.previousElementSibling);
      if (event.key === 'ArrowRight' && item.nextElementSibling) item.parentNode.insertBefore(item.nextElementSibling,item);
      tab.focus({preventScroll:true}); return;
    }
    const vertical = ['left','right'].includes(widget.dataset.position);
    const prev = vertical ? 'ArrowUp' : 'ArrowLeft', next = vertical ? 'ArrowDown' : 'ArrowRight';
    if (![prev,next,'Home','End'].includes(event.key)) return;
    event.preventDefault();
    const all = tabs(widget).filter(t=>!t.disabled), i = all.indexOf(tab);
    select(widget, all[event.key === 'Home' ? 0 : event.key === 'End' ? all.length-1 : (i+(event.key === next?1:-1)+all.length)%all.length], true);
  }, options);
  function changeControl(event) {
    const control = event.target.closest('[data-tabs-control]');
    if (!control) return;
    const widget = control.closest('.od-tabs-example').querySelector('.od-tabs');
    const key = control.dataset.tabsControl;
    const value = control.dataset.value ?? control.value;
    if (key === 'active') {select(widget,tabs(widget).find(t=>t.dataset.key===value));return;}
    widget.dataset[key] = value;
    if (key === 'position') owned(widget,'[role="tablist"]')[0].setAttribute('aria-orientation',['left','right'].includes(value)?'vertical':'horizontal');
    const active = tabs(widget).find(t=>t.getAttribute('aria-selected')==='true');
    if (active) align(widget, active);
    const list = owned(widget, '[role="tablist"]')[0];
    if (list) updateEdges(list);
  }
  root.addEventListener('change',changeControl,options);
  root.addEventListener('dropdown-change',changeControl,options);
  // Keep the original slots fixed until release so animated neighbors never change hit testing.
  let drag;
  let suppressClick;
  root.addEventListener('pointerdown', event => {
    suppressClick = null;
    const tab = event.target.closest('[data-draggable] [role=tab]');
    if (!tab || drag || event.button !== 0 || !event.isPrimary) return;
    const item = tab.closest('.od-tab-item');
    const list = item.parentElement;
    const items = [...list.children];
    const slots = items.map(el => el.getBoundingClientRect());
    const from = items.indexOf(item);
    tab.setPointerCapture(event.pointerId);
    drag = {tab, item, list, items, slots, from, to:from, start:event.clientX, id:event.pointerId};
  }, options);
  root.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const {item, list, items, slots, from, start} = drag;
    const delta = event.clientX - start;
    if (!drag.moving) {
      if (Math.abs(delta) < 4) return;
      drag.moving = true;
      list.setAttribute('data-sorting','');
      item.setAttribute('data-moving','');
    }
    const left = Math.max(slots[0].left, Math.min(slots.at(-1).right - slots[from].width, slots[from].left + delta));
    item.style.transform = 'translateX(' + (left - slots[from].left) + 'px)';
    const center = left + slots[from].width / 2;
    let to = from;
    while (to > 0 && center < slots[to].left) to--;
    while (to < items.length - 1 && center > slots[to].right) to++;
    if (to === drag.to) return;
    drag.to = to;
    const stride = slots[from].width + slots[1].left - slots[0].right;
    items.forEach((el,i) => {
      if (i === from) return;
      const shift = i > from && i <= to ? -stride : i < from && i >= to ? stride : 0;
      el.style.transform = 'translateX(' + shift + 'px)';
    });
  }, options);
  function finishDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const {tab, item, list, items, moving, from, to} = drag;
    drag = null;
    if (!moving) return;
    suppressClick = tab;
    const before = items.map(el => el.getBoundingClientRect().left);
    list.removeAttribute('data-sorting');
    item.removeAttribute('data-moving');
    items.forEach(el => el.style.removeProperty('transform'));
    if (event.type === 'pointerup' && from !== to) {
      list.insertBefore(item, from < to ? items[to].nextSibling : items[to]);
      tab.focus({preventScroll:true});
    }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      items.forEach((el,i) => {
        const dx = before[i] - el.getBoundingClientRect().left;
        if (dx) el.animate([{transform:'translateX('+dx+'px)'},{transform:'none'}],{duration:150,easing:'ease-out'});
      });
    }
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) root.addEventListener(type,finishDrag,options);
  root.addEventListener('click', event => {
    if (event.detail && suppressClick?.contains(event.target)) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    suppressClick = null;
  }, {capture:true, ...options});
  return setup;
}
