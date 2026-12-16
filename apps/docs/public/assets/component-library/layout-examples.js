export function mountGridPreview(root, signal) {
  function render(slider) {
    const demo = slider.closest('[data-grid-responsive]');
    const width = slider.valueAsNumber;
    const rows = [...demo.querySelectorAll('[data-grid-min]')];
    const active = rows.findLast(row => width >= Number(row.dataset.gridMin));
    const column = Number(demo.dataset.column);
    const gutter = Number(demo.dataset.gutter);
    const available = width - 2 * Number(demo.dataset.minMargin);
    const count = Math.floor((available + gutter) / (column + gutter));
    const used = count * column + (count - 1) * gutter;
    const margin = (width - used) / 2;
    const diagram = demo.querySelector('[data-grid-diagram]');
    const columns = diagram.querySelectorAll('.grid-anatomy-column');
    if (columns.length !== count) {
      for (let i = count; i < columns.length; i++) columns[i].remove();
      for (let i = columns.length; i < count; i++) {
        const track = diagram.ownerDocument.createElement('span');
        track.className = 'grid-anatomy-column';
        track.style.gridColumn = String(2 * i + 2);
        diagram.append(track);
      }
      diagram.querySelector('[data-slot-pointer]').style.gridColumn = String(2 * Math.round(count * 0.38) + 1);
      diagram.querySelector('[data-column-pointer]').style.gridColumn = String(2 * Math.ceil(count * 0.68));
    }
    diagram.style.setProperty('--grid-preview-width', 100 * width / Number(slider.max) + '%');
    demo.querySelector('[data-grid-count]').textContent = count + ' 列';
    demo.querySelector('[data-grid-gaps]').textContent = (count - 1) + ' 个';

    for (const row of rows) {
      if (row === active) row.setAttribute('aria-current', 'true');
      else row.removeAttribute('aria-current');
    }
    const track = size => `minmax(0,${size}fr)`;
    diagram.style.gridTemplateColumns = `${track(margin)} ${track(column)} repeat(${count - 1}, ${track(gutter)} ${track(column)}) ${track(margin)}`;
    demo.querySelector('[data-grid-width-value]').value = width + ' px';
    demo.querySelector('[data-grid-column-value]').textContent = column + ' px';
    demo.querySelector('[data-grid-gutter-value]').textContent = gutter + ' px';
    demo.querySelector('[data-grid-margin-value]').textContent = margin + ' / ' + margin + ' px';
    slider.setAttribute('aria-valuetext', width + ' px，' + active.cells[0].textContent.trim() + '，' + count + ' 列');
  }

  root.addEventListener('input', event => {
    const control = event.target;
    if (control.matches('[data-grid-width]')) render(control);
    if (control.matches('[data-grid-span]')) {
      const demo = control.closest('[data-grid-wrap]');
      const cell = demo.querySelector('[data-grid-span-cell]');
      const span = control.valueAsNumber;
      const label = span + ' 列';
      cell.style.setProperty('--grid-column', 'span ' + span);
      cell.firstElementChild.textContent = label;
      const width = span * Number(demo.dataset.column) + (span - 1) * Number(demo.dataset.gutter);
      cell.lastElementChild.textContent = width + ' px';
      const measurement = label + ' · ' + width + ' px';
      demo.querySelector('output').value = measurement;
      control.setAttribute('aria-valuetext', measurement);
    }
  }, {signal});

  return function setupGridPreview() {
    const slider = root.querySelector('[data-grid-width]');
    if (!slider) return;
    slider.valueAsNumber = slider.ownerDocument.documentElement.clientWidth;
    render(slider);
  };
}

export function mountLayoutExamples(root, signal) {
  let masonryWidth;
  const masonryResize = new ResizeObserver(([entry]) => {
    if (entry.contentRect.width === masonryWidth) return;
    masonryWidth = entry.contentRect.width;
    packMasonry(entry.target);
  });
  signal?.addEventListener('abort', () => masonryResize.disconnect(), {once:true});

  function readColumns(slider) {
    const columns = slider.list.options[slider.valueAsNumber].label;
    slider.setAttribute('aria-valuetext', columns + ' 列');
    slider.form.querySelector('output[for="' + slider.id + '"]').value = columns;
    return columns;
  }

  function syncMasonry(form) {
    const columns = readColumns(form.querySelector('[data-masonry-columns]'));
    const wall = form.querySelector('[data-masonry-wall]');
    wall.style.setProperty('--masonry-demo-columns', columns);
    packMasonry(wall);
  }

  function packMasonry(wall) {
    if (!wall.isConnected) return;
    const cards = [...wall.children];
    // Clear old placements so they cannot create implicit columns at the new width.
    for (const card of cards) {
      card.style.gridColumn = '';
      card.style.gridRow = '';
    }
    const style = getComputedStyle(wall);
    const columns = style.gridTemplateColumns.split(' ').length;
    const gap = parseFloat(style.columnGap);
    const nextRows = Array(columns).fill(1);
    const cardSizes = cards.map(card => Math.ceil(card.getBoundingClientRect().height + gap));
    wall.setAttribute('data-masonry-packed', '');
    cards.forEach((card, index) => {
      const start = Math.min(...nextRows);
      const column = nextRows.indexOf(start);
      card.style.gridColumn = column + 1;
      card.style.gridRow = start + ' / span ' + cardSizes[index];
      nextRows[column] += cardSizes[index];
    });
  }

  root.addEventListener('input', event => {
    const control = event.target;
    if (control.matches('[data-masonry-columns]')) syncMasonry(control.form);
  }, {signal});

  root.addEventListener('click', event => {
    const add = event.target.closest('[data-masonry-add]');
    if (!add) return;
    const wall = add.form.querySelector('[data-masonry-wall]');
    const number = wall.childElementCount + 1;
    const originals = wall.querySelectorAll('article:not([data-masonry-added])');
    const card = originals[(number - 1) % originals.length].cloneNode(true);
    card.setAttribute('data-masonry-added', '');
    card.querySelector('.masonry-example-title').textContent = '设计灵感 ' + number;
    wall.append(card);
    packMasonry(wall);
  }, {signal});

  root.addEventListener('reset', event => {
    const form = event.target;
    if (form.id === 'preview-masonry') {
      const wall = form.querySelector('[data-masonry-wall]');
      wall.querySelectorAll('[data-masonry-added]').forEach(card => card.remove());
      requestAnimationFrame(() => syncMasonry(form));
    }
  }, {signal});

  return function setupMasonry() {
    masonryResize.disconnect();
    const wall = root.querySelector('[data-masonry-wall]');
    if (!wall) return;
    masonryWidth = wall.getBoundingClientRect().width;
    packMasonry(wall);
    masonryResize.observe(wall);
  };
}
