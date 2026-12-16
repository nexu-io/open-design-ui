export function mountExampleCode(root, copyCode, signal) {
  root.addEventListener('click', async event => {
    const full = event.target.closest('[data-full-example-code]');
    if (full) {
      const source = full.closest('.sample-code').querySelector('pre code');
      const url = URL.createObjectURL(new Blob([source.textContent], {type:'text/plain;charset=utf-8'}));
      window.open(url, '_blank', 'noopener');
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      return;
    }
    const button = event.target.closest('[data-copy-example-code]');
    if (!button) return;

    const panel = button.closest('.sample-code');
    const source = panel.querySelector('pre code');
    if (copyCode) {
      await copyCode(source.textContent);
      return;
    }

    const document = root.ownerDocument;
    try {
      await document.defaultView.navigator.clipboard.writeText(source.textContent);
      if (signal?.aborted) return;
      button.querySelector('span').hidden = false;
    } catch {
      if (signal?.aborted) return;
      panel.querySelector('details').open = true;
      const range = document.createRange();
      range.selectNodeContents(source);
      const selection = document.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
  }, {signal});
}
