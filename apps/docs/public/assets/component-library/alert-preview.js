export function mountAlertPreview(root, signal) {
  root.addEventListener('click', event => {
    const control = event.target.closest('[data-alert-dismiss], [data-alert-restore]');
    if (!control || !control.closest('#preview-alert')) return;

    const sample = control.closest('.sample-stage');
    if (control.hasAttribute('data-alert-dismiss')) {
      control.closest('.alert-note').hidden = true;
      const restore = sample.querySelector('[data-alert-restore]');
      restore.hidden = false;
      restore.focus({preventScroll: true});
      return;
    }

    const dismissed = sample.querySelectorAll('.alert-note[hidden]');
    dismissed.forEach(note => { note.hidden = false; });
    control.hidden = true;
    dismissed[0]?.querySelector('[data-alert-dismiss]').focus();
  }, {signal});
}
