import { useEffect, useState } from 'react';
import { Avatar } from 'open-design-ui/avatar';
import { Badge } from 'open-design-ui/badge';
import { BendSlider } from 'open-design-ui/bend-slider';
import { Blur } from 'open-design-ui/blur';
import { Button } from 'open-design-ui/button';
import { CanvasDock } from 'open-design-ui/canvas-dock';
import { ColorPicker } from 'open-design-ui/color-picker';
import { DarkMode, type ThemeMode } from 'open-design-ui/dark-mode';
import { Dropdown, DropdownTrigger, DropdownContent, DropdownItem } from 'open-design-ui/dropdown';
import {
  RiArrowDownSLine,
  RiImageLine,
  RiLayoutGridLine,
  RiFontSize,
  RiSparkling2Line,
  RiRestartLine,
} from 'open-design-ui/icons';
import { PromptInput } from 'open-design-ui/prompt-input';
import { RailRecentMenu } from 'open-design-ui/rail-recent-menu';
import { Slider } from 'open-design-ui/slider';
import { TabsSliding } from 'open-design-ui/tabs-sliding';
import { TaskProgress } from 'open-design-ui/task-progress';
import { ThinkingStatus } from 'open-design-ui/thinking-status';
import { artworks } from './artworks';
import { useCopyFeedback } from './copy-button';
import { useLocale } from './locale';
import { withBase } from './navigation';

export interface StudioProps {
  mode: ThemeMode;
  onTheme: (mode: ThemeMode) => void;
}

export function Studio({ mode, onTheme }: StudioProps) {
  const { isEn, t } = useLocale();
  const [project, setProject] = useState(isEn ? 'Drift / Summer Series' : 'Drift / 夏季特展');
  const [tool, setTool] = useState<string | null>('poster');
  const [image, setImage] = useState(0);
  const [color, setColor] = useState('#FFF7C7');
  const [zoom, setZoom] = useState(100);
  const [bend, setBend] = useState(32);
  const [request, setRequest] = useState('');
  const [version, setVersion] = useState(1);
  const notify = useCopyFeedback();

  const tools = [
    { id: 'poster', label: t('完整海报', 'Full poster'), icon: <RiLayoutGridLine /> },
    { id: 'image', label: t('仅看底图', 'Backdrop only'), icon: <RiImageLine /> },
    { id: 'type', label: t('仅看排版', 'Typography only'), icon: <RiFontSize /> },
  ];

  const artTitle = (idx: number) => (isEn ? artworks[idx].enTitle : artworks[idx].title);

  function reset() {
    setZoom(100);
    setBend(32);
    setColor('#FFF7C7');
  }

  useEffect(() => {
    if (!request) return;
    const timer = window.setTimeout(() => {
      const seed = Array.from(request).reduce((sum, char) => sum + char.charCodeAt(0), 0);
      setImage((i) => (i + 1 + (seed % (artworks.length - 1))) % artworks.length);
      setBend(20 + (seed % 55));
      setVersion((v) => v + 1);
      setRequest('');
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [request]);

  return (
    <>
      <div className="scene-bar scene-row">
        <RiSparkling2Line size={20} />
        <strong>{project}</strong>
        <RailRecentMenu
          labels={
            isEn
              ? {
                  trigger: 'Project actions',
                  rename: 'Rename',
                  duplicate: 'Duplicate',
                  share: 'Share',
                  export: 'Export ZIP',
                  delete: 'Delete',
                  confirmDelete: 'Confirm delete',
                  cancel: 'Cancel',
                }
              : undefined
          }
          onAction={(action) => {
            if (action === 'rename')
              setProject(
                window.prompt(t('项目名称', 'Project name'), project)?.trim().slice(0, 30) || project,
              );
            if (action === 'duplicate') setProject(project.slice(0, 26) + t(' · 副本', ' · Copy'));
            if (action === 'delete') {
              setProject(t('新画布', 'Untitled canvas'));
              setImage(0);
              setVersion(1);
              reset();
              setRequest('');
            }
            if (action === 'share' || action === 'export')
              notify(t('本地演示，未实际分享或导出。', 'Local demo only — nothing was shared or exported.'));
          }}
        />
        <div className="scene-row scene-end">
          <DarkMode value={mode} onValueChange={onTheme} />
          <Badge dot variant="success">
            <Avatar size="sm" src={withBase('/assets/avatar-default.png')} alt="Mia" />
          </Badge>
        </div>
      </div>
      <div className="studio-body">
        <div className="studio-desk">
          <div className="studio-poster" style={{ color }}>
            {tool !== 'type' && (
              <>
                <img
                  src={artworks[image].src}
                  alt={artTitle(image)}
                  style={{ transform: 'scale(' + zoom / 100 + ')' }}
                />
                <Blur
                  variant="progressive"
                  direction="bottom"
                  intensity="sm"
                  className="studio-poster-blur"
                />
              </>
            )}
            {tool !== 'image' && (
              <>
                <small>OPEN STUDIO　 /　 SUMMER SERIES</small>
                <b>Drift</b>
                <svg viewBox="0 0 600 120" aria-hidden="true">
                  {Array.from({ length: 12 }, (_, i) => (
                    <path
                      key={i}
                      fill="none"
                      stroke="currentColor"
                      d={`M0 ${38 + i * 5} Q150 ${38 - bend + i * 8} 300 60 T600 ${38 + i * 5}`}
                    />
                  ))}
                </svg>
                <small>
                  {isEn
                    ? `VOL. ${String(version).padStart(2, '0')}   ·   ${artTitle(image).toUpperCase()}`
                    : `VOL. ${String(version).padStart(2, '0')}　　 浮 游　 /　 ${artTitle(image)}`}
                </small>
              </>
            )}
          </div>
          <CanvasDock
            aria-label={t('画布工具栏', 'Canvas toolbar')}
            tools={tools}
            defaultValue="poster"
            onValueChange={setTool}
          />
          <PromptInput
            mode="dock"
            defaultValue={t(
              '换一张夏日底图，给海报加上起伏的水纹',
              'Swap to a summer backdrop and add flowing ripples to the poster',
            )}
            placeholder={t('描述下一版海报', 'Describe the next poster iteration')}
            labels={isEn ? { collapse: 'Collapse', send: 'Send' } : undefined}
            disabled={!!request}
            onSend={setRequest}
            tools={
              <span className="scene-row">
                <RiSparkling2Line />
                {t(`本地生成 · V${version}`, `Local gen · V${version}`)}
              </span>
            }
          />
        </div>
        <div className="studio-options">
          <div className="scene-row">
            <strong>{t('画布属性', 'Canvas inspector')}</strong>
            <Button
              type="button"
              className="scene-end"
              variant="ghost"
              size="sm"
              aria-label={t('重置画布属性', 'Reset canvas inspector')}
              icon={<RiRestartLine />}
              onClick={reset}
            />
          </div>
          <TabsSliding
            label={t('画布面板', 'Canvas panels')}
            items={[
              {
                value: 'design',
                label: t('设计', 'Design'),
                content: (
                  <div className="scene-stack">
                    <div className="scene-row">
                      {t('底图', 'Backdrop')}
                      <Dropdown>
                        <DropdownTrigger className="scene-end">
                          {artTitle(image)} <RiArrowDownSLine />
                        </DropdownTrigger>
                        <DropdownContent>
                          {artworks.map((art, i) => (
                            <DropdownItem key={art.title} onClick={() => setImage(i)}>
                              {isEn ? art.enTitle : art.title}
                            </DropdownItem>
                          ))}
                        </DropdownContent>
                      </Dropdown>
                    </div>
                    <div className="scene-row">
                      {t('标题与线条', 'Title & lines')}{' '}
                      <ColorPicker
                        label={t('海报前景色', 'Poster foreground')}
                        className="scene-end"
                        value={color}
                        onValueChange={setColor}
                      />
                    </div>
                    <div className="scene-row">
                      {t('底图缩放', 'Backdrop zoom')} <code className="scene-end">{zoom}%</code>
                    </div>
                    <Slider
                      label={t('底图缩放', 'Backdrop zoom')}
                      value={zoom}
                      min={100}
                      max={200}
                      onPreview={setZoom}
                      onCommit={setZoom}
                    />
                    <div>{t('波纹弯度', 'Wave bend')}</div>
                    <BendSlider
                      label={t('波纹弯度', 'Wave bend')}
                      value={bend}
                      min={0}
                      max={90}
                      unit="°"
                      onValueChange={setBend}
                      onValueCommit={setBend}
                    />
                  </div>
                ),
              },
              {
                value: 'layers',
                label: t('图层', 'Layers'),
                content: (
                  <div className="scene-stack">
                    {tools.map((item) => (
                      <div key={item.id} className="scene-row">
                        {item.icon}
                        {item.label}
                        {tool === item.id && t(' · 当前', ' · Active')}
                      </div>
                    ))}
                    {t('使用画布下方的工具切换可见图层。', 'Use the dock below the canvas to toggle visible layers.')}
                  </div>
                ),
              },
            ]}
          />
          {request && (
            <ThinkingStatus label={t('正在生成新海报', 'Generating next poster')}>
              {request}
            </ThinkingStatus>
          )}
          <TaskProgress
            labels={isEn ? { done: 'Done', running: 'Running', pending: 'Pending' } : undefined}
            steps={[
              {
                id: 'compose',
                title: t(
                  '海报合成 · V' + (request ? version + 1 : version),
                  'Poster compose · V' + (request ? version + 1 : version),
                ),
                status: request ? 'running' : 'done',
                details: request
                  ? t('匹配底图并调整波纹…', 'Matching backdrop and wave curve…')
                  : artTitle(image),
              },
            ]}
          />
        </div>
      </div>
    </>
  );
}
