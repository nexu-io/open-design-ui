import registry from 'open-design-ui/registry.json';
import { scenes } from './agent-data';
import { CopyButton } from './copy-button';
import { useLocale } from './locale';
import { DocLink } from './navigation';
import { Studio, type StudioProps } from './showcase-studio';
import { Workbench } from './showcase-workbench';
import { Gallery, Review } from './showcase-collection';
import './showcase.css';

export function ShowcasePage(props: StudioProps) {
  const { locale, isEn, t } = useLocale();
  const views = {
    studio: <Studio key={locale} {...props} />,
    workbench: <Workbench key={locale} />,
    gallery: <Gallery key={locale} />,
    review: <Review key={locale} />,
  };
  return (
    <>
      <div className="page-header">
        <h1>{t('场景示例', 'Showcases')}</h1>
        <p className="page-description">
          {t(
            '从一张展览海报到整套发布流程。所有操作都在本地演示，刷新后重置。',
            'From a first exhibition poster to launch sign-off. Every interaction runs locally and resets on reload.',
          )}
        </p>
      </div>
      {scenes.map(({ id, title, enTitle, description, enDescription, components }, index) => {
        const displayTitle = isEn ? enTitle : title;
        const displayDescription = isEn ? enDescription : description;
        const items = components.map((name) => registry.items.find((item) => item.name === name)!);
        const prompt = isEn
          ? [
              `Recreate "${enTitle}" in React using the open-design-ui Skill. Reference https://ui.open-design.ai/showcase?lang=en#${id}`,
              `${enDescription} Simulate state locally with sample data and no network calls.`,
              ...items.map((item) => `${item.export} -> ${item.import}`),
              'Read https://ui.open-design.ai/llms.txt, use semantic tokens and open-design-ui/icons, and verify keyboard focus, narrow viewports, and light/dark themes.',
            ].join('\n')
          : [
              '使用 React 和 open-design-ui Skill 复刻「' +
                title +
                '」。参考 https://ui.open-design.ai/showcase#' +
                id,
              description + ' 用本地数据模拟状态变化，避免外部请求。',
              ...items.map((item) => item.export + ' → ' + item.import),
              '查阅 https://ui.open-design.ai/llms.txt，使用语义变量与 open-design-ui/icons，验证键盘、窄屏与浅深主题。',
            ].join('\n');
        return (
          <section key={id} id={id} className="docs-section scene">
            <div className="scene-row">
              <h2>
                <small>0{index + 1}</small> {displayTitle}
              </h2>
              <CopyButton
                compact
                label={t('复制 Agent 复刻提示词', 'Copy Agent Prompt')}
                text={prompt}
              />
            </div>
            <p className="section-desc">{displayDescription}</p>
            <div className="scene-frame">{views[id]}</div>
            <div className="home-chip-links">
              {items.map((item) => (
                <DocLink key={item.name} href={'/components/' + item.name}>
                  {item.export}
                </DocLink>
              ))}
            </div>
          </section>
        );
      })}
    </>
  );
}
