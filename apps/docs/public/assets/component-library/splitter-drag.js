export function mountSplitterDrag(root, resize, signal, selector = '.splitter-divider') {
  let drag = null;

  root.addEventListener('pointerdown', event => {
    const divider = event.target.closest(selector);
    if (!divider || event.button !== 0 || drag) return;
    event.preventDefault();
    divider.setPointerCapture(event.pointerId);
    drag = {
      divider,
      pointerId: event.pointerId,
      startX: event.clientX,
      startValue: Number(divider.getAttribute('aria-valuenow')),
    };
    divider.setAttribute('data-dragging', '');
    divider.setAttribute('data-pointer-focus', '');
    divider.focus({preventScroll:true});
  }, {signal});

  root.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.pointerId) return;
    const {divider, startX, startValue, pointerId} = drag;
    if (divider.hasPointerCapture(pointerId)) {
      resize(divider, event.clientX - startX, startValue, event);
    }
  }, {signal});

  function finishDrag(event) {
    if (event.pointerId !== drag?.pointerId) return;
    drag.divider.removeAttribute('data-dragging');
    drag = null;
  }

  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    root.addEventListener(type, finishDrag, {signal});
  }

  function clearPointerFocus(event) {
    event.target.closest(selector)?.removeAttribute('data-pointer-focus');
  }

  root.addEventListener('focusout', clearPointerFocus, {signal});
  root.addEventListener('keydown', clearPointerFocus, {signal});
}
