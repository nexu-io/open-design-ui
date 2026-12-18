import { useEffect, useRef, useState } from 'react';
import { Button } from 'open-design-ui/button';
import {
  RiAddLine,
  RiArrowRightLine,
  RiCheckLine,
  RiCodeSSlashLine,
  RiDownload2Line,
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
import { DocLink, navigate } from './navigation';
import {
  COLOR_COUNT,
  radiusEntries,
  spacingEntries,
  textEntries,
  TOTAL_TOKEN_COUNT,
} from './token-data';

const INSTALL_CMD = 'npm install open-design-ui';
const GITHUB_REPO_URL = 'https://github.com/nexu-io/open-design-ui';

const QUICK_START_SNIPPET = `import 'open-design-ui/styles.css';
import { Button } from 'open-design-ui/button';
import { RiAddLine } from 'open-design-ui/icons';

export function CreateAction() {
  return (
    <Button type="button" variant="primary" icon={<RiAddLine />}>
      新建画布
    </Button>
  );
}`;

const SPOTLIGHT_ICONS: readonly { name: string; label: string; Icon: IconComponent }[] = [
  { name: 'RiSearchLine', label: '搜索', Icon: RiSearchLine },
  { name: 'RiAddLine', label: '新建', Icon: RiAddLine },
  { name: 'RiSparkling2Line', label: '智能', Icon: RiSparkling2Line },
  { name: 'RiPaletteLine', label: '颜色', Icon: RiPaletteLine },
  { name: 'RiLayoutGridLine', label: '网格', Icon: RiLayoutGridLine },
  { name: 'RiEqualizerLine', label: '调节', Icon: RiEqualizerLine },
  { name: 'RiFlashlightLine', label: '快捷', Icon: RiFlashlightLine },
  { name: 'RiMagicLine', label: '增强', Icon: RiMagicLine },
  { name: 'RiShapesLine', label: '图形', Icon: RiShapesLine },
  { name: 'RiCodeSSlashLine', label: '代码', Icon: RiCodeSSlashLine },
  { name: 'RiSunLine', label: '浅色', Icon: RiSunLine },
  { name: 'RiMoonLine', label: '深色', Icon: RiMoonLine },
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
      notify('复制失败，请手动复制。');
    }
  };

  const triggerCreateDemo = () => {
    if (simulating) return;
    setSimulating(true);
    simTimerRef.current = window.setTimeout(() => {
      setSimulating(false);
      notify('画布已创建');
    }, 1000);
  };

  return (
    <div className="home-root">
      <section className="home-hero" aria-label="Open Design UI 概览">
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
          <span>开放设计组件库</span>
        </h1>

        <div className="home-cta-row">
          <DocLink href="/components" className="od-btn primary home-cta-btn">
            浏览组件库
            <RiArrowRightLine size={15} />
          </DocLink>
          <DocLink href="/colors" className="od-btn od-btn-outline home-cta-btn">
            设计变量
          </DocLink>
          <button type="button" className="od-btn ghost home-cta-btn" onClick={onOpenExport}>
            <RiDownload2Line size={15} />
            导出变量
          </button>
        </div>

        <div className="home-install-bar">
          <div className="home-install-cmd">
            <RiTerminalBoxLine size={15} className="home-install-icon" />
            <code>{INSTALL_CMD}</code>
            <button
              type="button"
              className="home-install-copy"
              aria-label="复制安装命令"
              onClick={() => copyText(INSTALL_CMD, `已复制 ${INSTALL_CMD}`, true)}
            >
              {copiedInstall ? <RiCheckLine size={14} /> : <RiFileCopyLine size={14} />}
              <span>{copiedInstall ? '已复制' : '复制'}</span>
            </button>
          </div>
        </div>
      </section>

      <section className="home-section" aria-labelledby="home-live-heading">
        <div className="home-section-head">
          <h2 id="home-live-heading">组件预览</h2>
          <DocLink href="/components" className="home-section-link">
            全部组件 <RiArrowRightLine size={14} />
          </DocLink>
        </div>

        <div className="home-bento">
          <article className="home-bento-card home-bento-controls">
            <header className="home-card-top">
              <h3>基础控件</h3>
              <span className="home-status-chip">
                {playing ? '播放中' : '就绪'} · {muted ? '静音' : `${zoom}%`}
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
                    {simulating ? '创建中…' : '新建画布'}
                  </Button>
                  <Button type="button" variant="secondary" onClick={() => navigate('/components/button')}>
                    次要操作
                  </Button>
                  <Button type="button" variant="outline" onClick={() => navigate('/components/button')}>
                    描边按钮
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setMuted((m) => !m)}
                  >
                    {muted ? '已静音' : '文字按钮'}
                  </Button>
                </div>
              </div>

              <div className="home-control-divider" />

              <div className="home-control-split">
                <div className="home-control-group">
                  <span className="home-control-label">图标按钮</span>
                  <div className="home-control-row">
                    <Button
                      type="button"
                      variant="primary"
                      aria-label={playing ? '暂停' : '播放'}
                      icon={playing ? <RiPauseFill /> : <RiPlayFill />}
                      onClick={() => setPlaying((p) => !p)}
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      aria-label={muted ? '取消静音' : '静音'}
                      icon={muted ? <RiVolumeMuteLine /> : <RiVolumeUpLine />}
                      onClick={() => setMuted((m) => !m)}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      aria-label="放大 10%"
                      icon={<RiAddLine />}
                      onClick={() => setZoom((z) => Math.min(200, z + 10))}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      aria-label="重置"
                      icon={<RiEqualizerLine />}
                      onClick={() => {
                        setZoom(100);
                        setMuted(false);
                        setPlaying(false);
                        notify('已重置');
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
                    label="画布缩放"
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
                查看详情 <RiArrowRightLine size={14} />
              </DocLink>
            </footer>
          </article>

          <article className="home-bento-card home-bento-icons">
            <header className="home-card-top">
              <h3>图标</h3>
              <span className="home-status-chip home-chip-brand">3,229</span>
            </header>

            <div className="home-icon-wall" role="group" aria-label="精选图标">
              {SPOTLIGHT_ICONS.map(({ name, label, Icon }) => (
                <button
                  key={name}
                  type="button"
                  className="home-icon-tile"
                  title={`复制 ${name}`}
                  onClick={() =>
                    copyText(`import { ${name} } from 'open-design-ui/icons';`, `已复制 ${name}`)
                  }
                >
                  <Icon size={20} />
                  <span>{label}</span>
                </button>
              ))}
            </div>

            <footer className="home-card-footer">
              <DocLink href="/icons" className="home-inline-link home-inline-link-end">
                浏览全部图标 <RiArrowRightLine size={14} />
              </DocLink>
            </footer>
          </article>
        </div>
      </section>

      <section className="home-section" aria-labelledby="home-foundations-heading">
        <div className="home-section-head">
          <h2 id="home-foundations-heading">设计基础</h2>
          <button type="button" className="home-section-link" onClick={onOpenExport}>
            导出 {TOTAL_TOKEN_COUNT} 个变量 <RiArrowRightLine size={14} />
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
                颜色 <span>{COLOR_COUNT}</span>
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
                圆角 <span>{radiusEntries.length}</span>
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
                文本 <span>{textEntries.length}</span>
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
                间距 <span>{spacingEntries.length}</span>
              </h3>
            </div>
          </DocLink>
        </div>
      </section>

      <section className="home-section" aria-labelledby="home-quickstart-heading">
        <div className="home-section-head">
          <h2 id="home-quickstart-heading">快速开始</h2>
          <DocLink href="/guide" className="home-section-link">
            使用指南 <RiArrowRightLine size={14} />
          </DocLink>
        </div>
        <CodeBlock text={QUICK_START_SNIPPET} />
      </section>
    </div>
  );
}
