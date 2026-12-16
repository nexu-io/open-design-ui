export function mountAvatarPreview(root, signal) {
  root.addEventListener('click', event => {
    const trigger = event.target.closest('[data-avatar-trigger]');
    if (trigger) {
      const useDefault = trigger.toggleAttribute('data-avatar-fallback');
      const label = trigger.dataset.avatarTrigger;
      trigger.setAttribute('aria-label', (useDefault ? '显示图片头像' : '显示默认头像') + ' · ' + label);
      trigger.closest('.sample-stage').querySelector('[data-avatar-status]').textContent =
        label + '已切换为' + (useDefault ? '默认头像' : '图片头像');
      return;
    }

    const change = event.target.closest('[data-avatar-next-label]');
    if (!change) return;
    const avatar = change.closest('.sample-stage').querySelector('[data-avatar-labels]');
    const labels = avatar.dataset.avatarLabels.split('|');
    const index = (Number(avatar.dataset.avatarLabelIndex ?? 0) + 1) % labels.length;
    const label = labels[index];
    avatar.dataset.avatarLabelIndex = index;
    avatar.style.setProperty('--avatar-label-length', String(label.length));
    avatar.querySelector('span').textContent = label;
  }, {signal});
}
