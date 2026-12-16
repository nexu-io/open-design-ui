import {mountSplitterDrag} from './splitter-drag.js';

export function mountLayoutStructure(root, signal) {
  const handleSelector = '[data-layout-canvas] > .splitter-divider';
  const isPrimaryHandle = handle => handle.getAttribute('aria-controls') === 'layout-first-sidebar';

  function setCollapsed(canvas, toggle, collapsed) {
    const restoreHandleFocus = !collapsed && canvas.classList.contains('layout-combined-canvas')
      && toggle.ownerDocument.activeElement === toggle;
    canvas.toggleAttribute('data-collapsed', collapsed);
    toggle.setAttribute('aria-expanded', String(!collapsed));
    const label = collapsed ? '展开侧栏' : '折叠侧栏';
    toggle.setAttribute('aria-label', label);
    const text = toggle.querySelector('[data-layout-toggle-label]');
    if (text) text.textContent = label;
    const sidebarId = toggle.getAttribute('aria-controls');
    const handle = canvas.querySelector('.splitter-divider[aria-controls="' + sidebarId + '"]');
    if (handle) {
      const width = handle.getAttribute('aria-valuenow') + '%';
      handle.setAttribute('aria-valuetext', collapsed ? '已折叠，展开宽度 ' + width : width);
      if (restoreHandleFocus) handle.focus({preventScroll:true});
    }
  }

  function collapseSidebar(canvas) {
    const toggle = canvas.querySelector('[data-layout-toggle]');
    setCollapsed(canvas, toggle, true);
    toggle.focus({preventScroll:true});
  }

  function setSidebarWidth(handle, proposedWidth) {
    const min = Number(handle.getAttribute('aria-valuemin'));
    const max = Number(handle.getAttribute('aria-valuemax'));
    const width = Math.round(Math.max(min, Math.min(max, proposedWidth)));
    const canvas = handle.closest('[data-layout-canvas]');
    if (canvas.classList.contains('layout-combined-canvas')) {
      const property = isPrimaryHandle(handle) ? '--layout-primary-ratio' : '--layout-secondary-ratio';
      canvas.style.setProperty(property, String(width / 100));
    } else {
      canvas.style.setProperty('--layout-sider-width', width + '%');
    }
    handle.setAttribute('aria-valuenow', width);
    handle.setAttribute('aria-valuetext', width + '%');
  }

  function setPreviewWidth(slider, width) {
    const sample = slider.closest('.sample');
    const frame = sample.querySelector('[data-layout-responsive-frame]');
    const value = width + '%';
    frame.style.inlineSize = value;
    frame.querySelector('[data-layout-canvas]').toggleAttribute('data-collapsed', width <= Number(frame.dataset.layoutCollapseAt));
    sample.querySelector('[data-layout-preview-width-value]').value = value;
  }

  root.addEventListener('click', event => {
    const toggle = event.target.closest('[data-layout-toggle]');
    if (!toggle) return;
    const canvas = toggle.closest('.sample').querySelector('[data-layout-canvas]');
    setCollapsed(canvas, toggle, toggle.getAttribute('aria-expanded') === 'true');
  }, {signal});

  root.addEventListener('input', event => {
    const slider = event.target;
    if (!slider.matches('[data-layout-preview-width]')) return;
    setPreviewWidth(slider, slider.valueAsNumber);
  }, {signal});

  mountSplitterDrag(root, (handle, delta, startValue, event) => {
    const canvas = handle.closest('[data-layout-canvas]');
    const combined = canvas.classList.contains('layout-combined-canvas');
    const primary = isPrimaryHandle(handle);
    let range = canvas.getBoundingClientRect().width;
    if (combined) {
      const style = getComputedStyle(canvas);
      range -= 2 * parseFloat(style.getPropertyValue('--splitter-divider-gap'));
      if (primary) {
        const min = parseFloat(style.getPropertyValue('--layout-primary-min'));
        const max = parseFloat(style.getPropertyValue('--layout-primary-max'));
        const share = Number(style.getPropertyValue('--layout-primary-max-share'));
        range = Math.min(max, range * share) - min;
      }
    }
    if (range <= 0) return;
    if (combined && !primary) {
      const sidebar = handle.ownerDocument.getElementById(handle.getAttribute('aria-controls'));
      if (event.clientX < sidebar.getBoundingClientRect().left) {
        handle.releasePointerCapture(event.pointerId);
        collapseSidebar(canvas);
        return;
      }
    }
    setSidebarWidth(handle, startValue + delta / range * 100);
  }, signal, handleSelector);

  root.addEventListener('keydown', event => {
    const handle = event.target.closest(handleSelector);
    if (!handle) return;
    const width = Number(handle.getAttribute('aria-valuenow'));
    const minimum = Number(handle.getAttribute('aria-valuemin'));
    const widths = {
      ArrowLeft: width - 2,
      ArrowRight: width + 2,
      Home: minimum,
      End: Number(handle.getAttribute('aria-valuemax')),
    };
    if (!Object.hasOwn(widths, event.key)) return;
    event.preventDefault();
    const canvas = handle.closest('[data-layout-canvas]');
    if (event.key === 'ArrowLeft' && width === minimum && canvas.classList.contains('layout-combined-canvas') && !isPrimaryHandle(handle)) {
      collapseSidebar(canvas);
      return;
    }
    setSidebarWidth(handle, widths[event.key]);
  }, {signal});

  root.addEventListener('reset', event => {
    const form = event.target;
    if (form.id !== 'preview-layout') return;
    for (const toggle of form.querySelectorAll('[data-layout-toggle]')) {
      setCollapsed(toggle.closest('.sample').querySelector('[data-layout-canvas]'), toggle, false);
    }
    for (const handle of form.querySelectorAll('.splitter-divider')) {
      setSidebarWidth(handle, Number(handle.dataset.splitterWidth));
    }
    const slider = form.querySelector('[data-layout-preview-width]');
    setPreviewWidth(slider, Number(slider.defaultValue));
  }, {signal});
}
