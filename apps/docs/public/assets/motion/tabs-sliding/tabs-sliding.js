// Adapted from Transitions.dev Tabs sliding. CSS owns the motion timing.
export function mountSlidingTabs(bar, onChange = () => {}) {
  const pill = bar.querySelector('.t-tabs-pill');
  const tabs = [...bar.querySelectorAll('.t-tab')];
  const life = new AbortController();
  const { signal } = life;
  let disposed = false;
  const active = () => tabs.find(tab => tab.getAttribute('aria-selected') === 'true') || tabs[0];

  function moveTo(tab, animate) {
    if (!tab) return;
    const prev = pill.style.transition;
    if (!animate) pill.style.transition = 'none';
    // translateY also keeps wrapped controls aligned at narrow widths.
    pill.style.transform = `translate(${tab.offsetLeft}px, ${tab.offsetTop - parseFloat(getComputedStyle(pill).top)}px)`;
    pill.style.width = `${tab.offsetWidth}px`;
    pill.style.height = `${tab.offsetHeight}px`;
    if (!animate) {
      void pill.offsetWidth;
      pill.style.transition = prev;
    }
  }

  function select(tab) {
    if (!tabs.includes(tab)) return;
    const changed = active() !== tab;
    tabs.forEach(item => {
      item.setAttribute('aria-selected', String(item === tab));
      item.tabIndex = item === tab ? 0 : -1;
    });
    moveTo(tab, true);
    if (changed) onChange(tab);
  }

  bar.addEventListener('click', event => select(event.target.closest('.t-tab')), { signal });
  bar.addEventListener('keydown', event => {
    const index = tabs.indexOf(event.target.closest('.t-tab'));
    if (index < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const direction = getComputedStyle(bar).direction === 'rtl' ? -1 : 1;
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1
      : (index + (event.key === 'ArrowRight' ? direction : -direction) + tabs.length) % tabs.length;
    select(tabs[next]);
    tabs[next].focus();
  }, { signal });

  tabs.forEach(tab => { tab.tabIndex = tab === active() ? 0 : -1; });
  moveTo(active(), false);
  const resize = new ResizeObserver(() => moveTo(active(), false));
  resize.observe(bar);
  tabs.forEach(tab => resize.observe(tab));
  document.fonts?.ready.then(() => { if (!disposed) moveTo(active(), false); });
  return () => { disposed = true; life.abort(); resize.disconnect(); };
}
