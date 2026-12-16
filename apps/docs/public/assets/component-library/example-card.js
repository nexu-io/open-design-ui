const defaultIcons = {
  copy: '<span class="sample-icon sample-icon-copy" aria-hidden="true"></span>',
  disclosure: '<span class="sample-icon sample-icon-disclosure" aria-hidden="true"></span>',
};

export function exampleCard(title, content, {
  id, description, stageClass = '', codeContent = content,
  sourceFile, actions, icons = defaultIcons,
} = {}) {
  const code = codeContent.trim().replace(/^    /gm, '');
  const escapedCode = code.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const heading = `<h2${id ? ` id="${id}-heading"` : ''}>${title}</h2>`;
  const descriptionMarkup = Array.isArray(description)
    ? `<ul class="sample-description">${description.map(item => `<li>${item}</li>`).join('')}</ul>`
    : description && `<p class="sample-description">${description}</p>`;
  return `<section class="sample"${id ? ` id="${id}" aria-labelledby="${id}-heading"` : ''}>
  ${actions ? `<div class="sample-heading">${heading}${actions}</div>` : heading}${descriptionMarkup ? `
  ${descriptionMarkup}` : ''}
  <div class="sample-card">
    <div class="sample-stage${stageClass ? ' ' + stageClass : ''}">${content}</div>
    <div class="sample-code">
      <pre><code${sourceFile ? ` data-catalog-source-code="${sourceFile}"` : ''}>${escapedCode}</code></pre>
      <button type="button" class="sample-copy" data-copy-example-code${sourceFile ? ' disabled' : ''} aria-label="复制${title}代码" title="复制${title}代码">${icons.copy}<span hidden>已复制</span></button>
      <button type="button" class="sample-full" data-full-example-code aria-label="在新标签页查看${title}完整代码">完整代码 ↗</button>
      <details>
        <summary><span class="open-code">查看代码</span><span class="close-code">收起代码</span>${icons.disclosure}</summary>
      </details>
    </div>
  </div>
</section>`;
}
