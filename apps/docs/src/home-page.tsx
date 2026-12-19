import { useEffect, useRef, useState } from 'react';
import { Button } from 'open-design-ui/button';
import {
  RiAddLine,
  RiArrowRightLine,
  RiCheckLine,
  RiCodeSSlashLine,
  RiEqualizerLine,
  RiExternalLinkLine,
  RiFileCopyLine,
  RiFlashlightLine,
  RiGithubFill,
  RiLayoutGridLine,
  RiMagicLine,
  RiMoonLine,
  RiPaletteLine,
  RiPauseFill,
  RiPlayFill,
  RiSearchLine,
  RiShapesLine,
  RiSparkling2Line,
  RiSunLine,
  RiTerminalBoxLine,
  RiVolumeMuteLine,
  RiVolumeUpLine,
  type IconComponent,
} from 'open-design-ui/icons';
import { Slider } from 'open-design-ui/slider';
import { CodeBlock } from './code-block';
import { useCopyFeedback } from './copy-button';
import { useLocale } from './locale';
import { DocLink, navigate } from './navigation';
import {
  COLOR_COUNT,
  radiusEntries,
  spacingEntries,
  textEntries,
  TOTAL_TOKEN_COUNT,
} from './token-data';
import { AgentConnectMenu } from './agent-guide';
import { commands } from './agent-data';
import { HeroVitrine } from './hero-vitrine';
import './showcase.css';

const INSTALL_CMD = commands.skill;
const GITHUB_REPO_URL = 'https://github.com/nexu-io/open-design-ui';

const QUICK_START_ZH = `import 'open-design-ui/styles.css';
import { Button } from 'open-design-ui/button';
import { RiAddLine } from 'open-design-ui/icons';

export function CreateAction() {
  return (
    <Button type="button" variant="primary" icon={<RiAddLine />}>
      新建画布
    </Button>
  );
}`;

const QUICK_START_EN = `import 'open-design-ui/styles.css';
import { Button } from 'open-design-ui/button';
import { RiAddLine } from 'open-design-ui/icons';

export function CreateAction() {
  return (
    <Button type="button" variant="primary" icon={<RiAddLine />}>
      New canvas
    </Button>
  );
}`;

const SPOTLIGHT_ICONS: readonly { name: string; label: string; enLabel: string; Icon: IconComponent }[] = [
  { name: 'RiSearchLine', label: '搜索', enLabel: 'Search', Icon: RiSearchLine },
  { name: 'RiAddLine', label: '新建', enLabel: 'Add', Icon: RiAddLine },
  { name: 'RiSparkling2Line', label: '智能', enLabel: 'AI', Icon: RiSparkling2Line },
  { name: 'RiPaletteLine', label: '颜色', enLabel: 'Color', Icon: RiPaletteLine },
  { name: 'RiLayoutGridLine', label: '网格', enLabel: 'Grid', Icon: RiLayoutGridLine },
  { name: 'RiEqualizerLine', label: '调节', enLabel: 'Tune', Icon: RiEqualizerLine },
  { name: 'RiFlashlightLine', label: '快捷', enLabel: 'Quick', Icon: RiFlashlightLine },
  { name: 'RiMagicLine', label: '增强', enLabel: 'Enhance', Icon: RiMagicLine },
  { name: 'RiShapesLine', label: '图形', enLabel: 'Shapes', Icon: RiShapesLine },
  { name: 'RiCodeSSlashLine', label: '代码', enLabel: 'Code', Icon: RiCodeSSlashLine },
  { name: 'RiSunLine', label: '浅色', enLabel: 'Light', Icon: RiSunLine },
  { name: 'RiMoonLine', label: '深色', enLabel: 'Dark', Icon: RiMoonLine },
];

const NEUTRAL_STRIP = ['--N0', '--N1', '--N3', '--N5', '--N7', '--N9', '--N11'] as const;
const SPACING_BARS = ['--Spacing-2', '--Spacing-4', '--Spacing-6', '--Spacing-8', '--Spacing-10', '--Spacing-11'] as const;

export function HomePage({
  packageVersion,
  onOpenExport,
}: {
  packageVersion: string;
  onOpenExport: () => void;
}) {
  const notify = useCopyFeedback();
  const { isEn, t } = useLocale();
  const [copiedInstall, setCopiedInstall] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [zoom, setZoom] = useState(100);
  const copyTimerRef = useRef<number | undefined>(undefined);
  const simTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      if (simTimerRef.current) window.clearTimeout(simTimerRef.current);
    };
  }, []);

  const copyText = async (text: string, feedback: string, markInstall = false) => {
    try {
      await navigator.clipboard.writeText(text);
      notify(feedback);
      if (markInstall) {
        setCopiedInstall(true);
        if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
        copyTimerRef.current = window.setTimeout(() => setCopiedInstall(false), 1800);
      }
    } catch {
      notify(t('复制失败，请手动复制。', 'Copy failed. Please copy manually.'));
    }
  };

  const triggerCreateDemo = () => {
    if (simulating) return;
    setSimulating(true);
    simTimerRef.current = window.setTimeout(() => {
      setSimulating(false);
      notify(t('画布已创建', 'Canvas created'));
    }, 1000);
  };

  return (
    <div className="home-root">
      <section className="home-hero" aria-label={t('Open Design UI 概览', 'Open Design UI Overview')}>
        <div className="home-hero-badge-row">
          <span className="home-version-pill">
            <span className="live-dot" aria-hidden="true" />
            <span>open-design-ui</span>
            <code>v{packageVersion}</code>
          </span>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="home-repo-pill"
          >
            <RiGithubFill size={14} />
            <span>GitHub</span>
            <RiExternalLinkLine size={12} className="home-repo-ext" />
          </a>
        </div>

        <h1 className="home-title">
          Open Design UI
          <span>{t('开放设计组件库', 'Open Design Component Library')}</span>
        </h1>

        <div className="home-cta-row">
          <AgentConnectMenu />
          <DocLink href="/components" className="od-btn od-btn-outline home-cta-btn">
            Design System
            <RiArrowRightLine size={15} />
          </DocLink>
        </div>

        <div className="home-install-bar">
          <div className="home-install-cmd">
            <RiTerminalBoxLine size={15} className="home-install-icon" />
            <code>{INSTALL_CMD}</code>
            <button
              type="button"
              className="home-install-copy"
              aria-label={t('复制 Skill 安装命令', 'Copy Skill install command')}
              onClick={() => copyText(INSTALL_CMD, t(`已复制 ${INSTALL_CMD}`, `Copied ${INSTALL_CMD}`), true)}
            >
              {copiedInstall ? <RiCheckLine size={14} /> : <RiFileCopyLine size={14} />}
              <span>{copiedInstall ? t('已复制', 'Copied') : t('复制', 'Copy')}</span>
            </button>
          </div>
        </div>
        <HeroVitrine />
      </section>

      <section className="home-section" aria-labelledby="home-live-heading">
        <div className="home-section-head">
          <h2 id="home-live-heading">{t('组件预览', 'Component Preview')}</h2>
          <DocLink href="/components" className="home-section-link">
            {t('全部组件', 'All components')} <RiArrowRightLine size={14} />
          </DocLink>
        </div>

        <div className="home-bento">
          <article className="home-bento-card home-bento-controls">
            <header className="home-card-top">
              <h3>{t('基础控件', 'Core Controls')}</h3>
              <span className="home-status-chip">
                {playing ? t('播放中', 'Playing') : t('就绪', 'Ready')} · {muted ? t('静音', 'Muted') : `${zoom}%`}
              </span>
            </header>

            <div className="home-stage-surface">
              <div className="home-control-group">
                <span className="home-control-label">Button</span>
                <div className="home-control-row">
                  <Button
                    type="button"
                    variant="primary"
                    loading={simulating}
                    icon={<RiAddLine />}
                    onClick={triggerCreateDemo}
                  >
                    {simulating ? t('创建中…', 'Creating…') : t('新建画布', 'New canvas')}
                  </Button>
                  <Button type="button" variant="secondary" onClick={() => navigate('/components/button')}>
                    {t('次要操作', 'Secondary')}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => navigate('/components/button')}>
                    {t('描边按钮', 'Outline')}
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setMuted((m) => !m)}
                  >
                    {muted ? t('已静音', 'Muted') : t('文字按钮', 'Ghost')}
                  </Button>
                </div>
              </div>

              <div className="home-control-divider" />

              <div className="home-control-split">
                <div className="home-control-group">
                  <span className="home-control-label">{t('图标按钮', 'Icon Buttons')}</span>
                  <div className="home-control-row">
                    <Button
                      type="button"
                      variant="primary"
                      aria-label={playing ? t('暂停', 'Pause') : t('播放', 'Play')}
                      icon={playing ? <RiPauseFill /> : <RiPlayFill />}
                      onClick={() => setPlaying((p) => !p)}
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      aria-label={muted ? t('取消静音', 'Unmute') : t('静音', 'Mute')}
                      icon={muted ? <RiVolumeMuteLine /> : <RiVolumeUpLine />}
                      onClick={() => setMuted((m) => !m)}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      aria-label={t('放大 10%', 'Zoom in 10%')}
                      icon={<RiAddLine />}
                      onClick={() => setZoom((z) => Math.min(200, z + 10))}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label={t('重置', 'Reset')}
                      icon={<RiEqualizerLine />}
                      onClick={() => {
                        setZoom(100);
                        setMuted(false);
                        setPlaying(false);
                        notify(t('已重置', 'Reset'));
                      }}
                    />
                  </div>
                </div>

                <div className="home-control-group home-slider-group">
                  <div className="home-slider-head">
                    <span className="home-control-label">Slider</span>
                    <code>{zoom}%</code>
                  </div>
                  <Slider
                    label={t('画布缩放', 'Canvas zoom')}
                    min={25}
                    max={200}
                    step={5}
                    value={zoom}
                    onPreview={setZoom}
                    onCommit={setZoom}
                  />
                </div>
              </div>
            </div>

            <footer className="home-card-footer">
              <div className="home-chip-links">
                <DocLink href="/components/button">Button</DocLink>
                <DocLink href="/components/blur">Blur</DocLink>
                <DocLink href="/components/slider">Slider</DocLink>
              </div>
              <DocLink href="/components" className="home-inline-link">
                {t('查看详情', 'View details')} <RiArrowRightLine size={14} />
              </DocLink>
            </footer>
          </article>

          <article className="home-bento-card home-bento-icons">
            <header className="home-card-top">
              <h3>{t('图标', 'Icons')}</h3>
              <span className="home-status-chip home-chip-brand">3,229</span>
            </header>

            <div className="home-icon-wall" role="group" aria-label={t('精选图标', 'Spotlight icons')}>
              {SPOTLIGHT_ICONS.map(({ name, label, enLabel, Icon }) => (
                <button
                  key={name}
                  type="button"
                  className="home-icon-tile"
                  title={t(`复制 ${name}`, `Copy ${name}`)}
                  onClick={() =>
                    copyText(
                      `import { ${name} } from 'open-design-ui/icons';`,
                      t(`已复制 ${name}`, `Copied ${name}`),
                    )
                  }
                >
                  <Icon size={20} />
                  <span>{isEn ? enLabel : label}</span>
                </button>
              ))}
            </div>

            <footer className="home-card-footer">
              <DocLink href="/icons" className="home-inline-link home-inline-link-end">
                {t('浏览全部图标', 'Browse all icons')} <RiArrowRightLine size={14} />
              </DocLink>
            </footer>
          </article>
        </div>
      </section>

      <section className="home-section" aria-labelledby="home-foundations-heading">
        <div className="home-section-head">
          <h2 id="home-foundations-heading">{t('设计基础', 'Design Foundations')}</h2>
          <button type="button" className="home-section-link" onClick={onOpenExport}>
            {t(`导出 ${TOTAL_TOKEN_COUNT} 个变量`, `Export ${TOTAL_TOKEN_COUNT} tokens`)} <RiArrowRightLine size={14} />
          </button>
        </div>

        <div className="home-foundations-grid">
          <DocLink href="/colors" className="home-foundation-card">
            <div className="home-foundation-visual home-visual-colors" aria-hidden="true">
              <div className="home-color-strip">
                {NEUTRAL_STRIP.map((token) => (
                  <span key={token} style={{ background: `var(${token})` }} />
                ))}
              </div>
              <div className="home-color-accents">
                <span className="home-brand-pill" style={{ background: 'var(--B5)', color: '#121212' }}>
                  B5
                </span>
                <span className="home-status-dot" style={{ background: 'var(--Error)' }} />
                <span className="home-status-dot" style={{ background: 'var(--Link)' }} />
                <span className="home-status-dot" style={{ background: 'var(--Warning)' }} />
                <span className="home-status-dot" style={{ background: 'var(--Success)' }} />
              </div>
            </div>
            <div className="home-foundation-meta">
              <h3>
                {t('颜色', 'Colors')} <span>{COLOR_COUNT}</span>
              </h3>
            </div>
          </DocLink>

          <DocLink href="/radius" className="home-foundation-card">
            <div className="home-foundation-visual home-visual-radius" aria-hidden="true">
              <div className="home-radius-nest home-radius-outer">
                <div className="home-radius-nest home-radius-mid">
                  <div className="home-radius-nest home-radius-inner" />
                </div>
              </div>
            </div>
            <div className="home-foundation-meta">
              <h3>
                {t('圆角', 'Radius')} <span>{radiusEntries.length}</span>
              </h3>
            </div>
          </DocLink>

          <DocLink href="/text" className="home-foundation-card">
            <div className="home-foundation-visual home-visual-text" aria-hidden="true">
              <span className="home-type-aa">Aa</span>
              <span className="home-type-mono">
                {textEntries[0]?.name} – {textEntries[textEntries.length - 1]?.name}
              </span>
            </div>
            <div className="home-foundation-meta">
              <h3>
                {t('文本', 'Typography')} <span>{textEntries.length}</span>
              </h3>
            </div>
          </DocLink>

          <DocLink href="/spacing" className="home-foundation-card">
            <div className="home-foundation-visual home-visual-spacing" aria-hidden="true">
              {SPACING_BARS.map((token) => (
                <span key={token} className="home-spacing-tick" style={{ width: `calc(var(${token}) * 3)` }} />
              ))}
            </div>
            <div className="home-foundation-meta">
              <h3>
                {t('间距', 'Spacing')} <span>{spacingEntries.length}</span>
              </h3>
            </div>
          </DocLink>
        </div>
      </section>

      <section className="home-section" aria-labelledby="home-quickstart-heading">
        <div className="home-section-head">
          <h2 id="home-quickstart-heading">{t('快速开始', 'Quick Start')}</h2>
          <DocLink href="/guide" className="home-section-link">
            {t('使用指南', 'Usage guide')} <RiArrowRightLine size={14} />
          </DocLink>
        </div>
        <CodeBlock text={isEn ? QUICK_START_EN : QUICK_START_ZH} />
      </section>
    </div>
  );
}
