export function mountFlexPreview(root, signal) {
  function updateOverflow(track) {
    const preview = track.parentElement;
    const overflow = track.scrollWidth - track.clientWidth;
    preview.toggleAttribute('data-overflow-start', track.scrollLeft > 1);
    preview.toggleAttribute('data-overflow-end', overflow - track.scrollLeft > 1);
    if (overflow > 1) track.tabIndex = 0;
    else track.removeAttribute('tabindex');
  }

  function setGap(control, index) {
    const sample = control.closest('.sample');
    const step = control.list.options[index];
    sample.querySelector('[data-flex-track]').style.gap = 'var(' + step.dataset.spacingToken + ')';
    sample.querySelector('[data-flex-gap-value]').value = step.label;
    control.setAttribute('aria-valuetext', step.label);
  }

  root.addEventListener('dropdown-change', event => {
    const control = event.target;
    const sample = control.closest('#preview-flex .sample');
    if (!sample) return;

    if (control.matches('[data-flex-property]')) {
      const track = sample.querySelector('[data-flex-track]');
      track.style.setProperty(control.dataset.flexProperty, event.detail);
      if (track.hasAttribute('data-flex-overflow-track')) updateOverflow(track);
    }
  }, {signal});
  root.addEventListener('input', event => {
    const control = event.target;
    if (control.matches('[data-flex-gap]')) setGap(control, control.valueAsNumber);
  }, {signal});

  root.addEventListener('scroll', event => {
    if (event.target.matches?.('[data-flex-overflow-track]')) updateOverflow(event.target);
  }, {capture:true,signal});

  window.addEventListener('resize', () => {
    const track = root.querySelector('[data-flex-overflow-track]');
    if (track) updateOverflow(track);
  }, {signal});

  root.addEventListener('reset', event => {
    const form = event.target;
    if (form.id !== 'preview-flex') return;

    for (const track of form.querySelectorAll('[data-flex-track]')) track.removeAttribute('style');
    updateOverflow(form.querySelector('[data-flex-overflow-track]'));
    const gap = form.querySelector('[data-flex-gap]');
    setGap(gap, Number(gap.defaultValue));
  }, {signal});
}
