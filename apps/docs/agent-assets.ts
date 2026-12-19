import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { commands, scenes } from './src/agent-data';

export function agentAsset(file: string, pkgRoot: string, base: string) {
  const read = (name: string) => readFileSync(resolve(pkgRoot, name), 'utf8');
  if (file.endsWith('.json')) return read(file === 'tokens.json' ? 'tokens/tokens.json' : file);

  const registry = read('registry.json');
  const { items } = JSON.parse(registry) as typeof import('../../packages/open-design-ui/registry.json');
  const index = [
    '# Open Design UI',
    '> React 18/19 components, semantic tokens and icons for OpenDesign.',
    '## Install',
    [
      '```sh',
      '# Install library in a React 18/19 app',
      commands.npm,
      '',
      '# Install the consumer Skill for your coding agent',
      commands.skill,
      '',
      '# Optional: install lint guardrails and check changed files',
      commands.lint,
      '',
      '# Library contributors only: install all 4 workspace skills',
      commands.all,
      '```',
    ].join('\n'),
    '## Agent rules',
    [
      '- Choose one entry point: open-design-ui/styles.css (compiled), open-design-ui/theme.css (Tailwind v4 + host source scanning), or open-design-ui/tokens.css (variables only).',
      '- Use semantic --od-* roles, test light/dark and keyboard focus. Preserve handlers and accessible labels. Use Button with icon and aria-label instead of deprecated IconButton.',
      '- Import named icons from open-design-ui/icons. Preview Slider changes with onPreview and persist with onCommit.',
      `- [Skill guide](${base}/guide#agent-skills) · [Full context](${base}/llms-full.txt)`,
      `- [Registry](${base}/registry.json) · [Tokens](${base}/tokens.json) · [Icons](${base}/icons-manifest.json)`,
    ].join('\n'),
    '## Foundations',
    ['colors', 'radius', 'spacing', 'text', 'icons'].map((name) => `- [${name}](${base}/${name})`).join('\n'),
    '## Showcases',
    scenes
      .map(({ id, enTitle, enDescription }) => `- [${enTitle}](${base}/showcase?lang=en#${id}): ${enDescription}`)
      .join('\n'),
    `## Components (${items.length})`,
    items
      .map((item) => {
        const exports = item.name === 'form' ? 'Form, FormItem' : item.export;
        const note =
          item.name === 'icon-button'
            ? ' (deprecated — prefer Button with icon + aria-label)'
            : '';
        return `- [${item.title}](${base}/components/${item.name}): import { ${exports} } from '${item.import}';${note}`;
      })
      .join('\n'),
  ];
  if (file === 'llms-full.txt') {
    for (const name of ['SKILL.md', 'rules/styling.md', 'rules/composition.md', 'rules/icons.md']) {
      index.push('## ' + name, read('../../skills/open-design-ui/' + name));
    }
    const tokens = JSON.parse(read('tokens/tokens.json'));
    index.push(
      '## Token roles (light / dark)',
      [...tokens.surfaceRoles, ...tokens.borderRoles, 'strong', 'text', 'muted', 'focus']
        .map((role) => `- --od-${role}: ${tokens.themes.light[role]} / ${tokens.themes.dark[role]}`)
        .join('\n'),
      '## registry.json',
      '```json\n' + registry.trim() + '\n```'
    );
  }
  return index.join('\n\n') + '\n';
}
