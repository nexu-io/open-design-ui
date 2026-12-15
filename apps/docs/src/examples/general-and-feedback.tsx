import { useEffect, useRef, useState } from 'react';
import { Alert, alertActionClasses, type AlertVariant } from 'open-design-ui/alert';
import { Blur } from 'open-design-ui/blur';
import { Button, type ButtonSize, type ButtonVariant } from 'open-design-ui/button';
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
} from 'open-design-ui/dropdown';
import { IconButton } from 'open-design-ui/icon-button';
import {
  RiAddLine,
  RiArrowDownSLine,
  RiDeleteBinLine,
  RiEditLine,
  RiGoogleFill,
  RiHome5Line,
  RiLoader4Line,
  RiMusic2Line,
  RiSearchLine,
  RiTiktokFill,
} from 'open-design-ui/icons';
import { Slider } from 'open-design-ui/slider';
import { Space } from 'open-design-ui/space';
import { Link, Paragraph, Text, Title } from 'open-design-ui/typography';
import { AlertDemo } from '../demos/alert-demo';
import alertCode from '../demos/alert-demo.tsx?raw';
import { BlurDemo } from '../demos/blur-demo';
import blurCode from '../demos/blur-demo.tsx?raw';
import { ButtonDemo } from '../demos/button-demo';
import buttonCode from '../demos/button-demo.tsx?raw';
import { IconButtonDemo } from '../demos/icon-button-demo';
import iconButtonCode from '../demos/icon-button-demo.tsx?raw';
import { SliderDemo } from '../demos/slider-demo';
import sliderCode from '../demos/slider-demo.tsx?raw';
import { TypographyDemo } from '../demos/typography-demo';
import typographyCode from '../demos/typography-demo.tsx?raw';
import { withBase } from '../navigation';
import type { ComponentDocs } from './types';

/* -------------------------------------------------------------------------- */
/*  Blur 模糊效果                                                              */
/* -------------------------------------------------------------------------- */

function BlurProgressiveExample() {
  return (
    <figure
      className="relative isolate m-0 h-[380px] overflow-hidden rounded-2xl bg-surface"
      style={{ clipPath: 'inset(0 round var(--r4))' }}
    >
      <img
        src={withBase('/assets/blur-photo.jpg')}
        alt="渐进式模糊背景示例"
        className="block size-full object-cover object-[center_44%]"
      />
      <Blur
        variant="progressive"
        direction="bottom"
        intensity="md"
        gradientScrim
        className="absolute inset-0 flex flex-col justify-end p-6 sm:p-8"
      >
        <span className="block text-[clamp(28px,5vw,48px)] leading-[1.1] font-semibold tracking-[-1px] text-(--od-overlay-ink)">
          OpenDesign
        </span>
        <span className="mt-2 block text-step-14 leading-relaxed text-(--od-overlay-ink)/90">
          让设计意图清晰可见
        </span>
      </Blur>
    </figure>
  );
}

function BlurBackdropExample() {
  const [strength, setStrength] = useState(8);
  const [liveStrength, setLiveStrength] = useState(8);
  const [enabled, setEnabled] = useState(true);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-5">
        <div className="flex items-center gap-3 text-step-13 text-text-1">
          <span>模糊强度</span>
          <Slider
            label="模糊强度"
            min={0}
            max={20}
            step={1}
            value={strength}
            disabled={!enabled}
            onPreview={setLiveStrength}
            onCommit={(next) => {
              setStrength(next);
              setLiveStrength(next);
            }}
            className={enabled ? 'w-36' : 'w-36 opacity-45'}
          />
          <output
            aria-label="当前模糊强度"
            className="min-w-9 font-mono text-step-12 text-text-0 tabular-nums"
          >
            {liveStrength}px
          </output>
        </div>

        <label className="inline-flex cursor-pointer items-center gap-2 text-step-13 text-text-1 select-none">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)}
            className="size-4 cursor-pointer accent-accent"
          />
          <span>启用模糊</span>
        </label>
      </div>

      <div
        className="relative isolate grid min-h-[260px] place-items-center overflow-hidden rounded-2xl border border-border p-8"
        style={{ clipPath: 'inset(0 round var(--r4))' }}
      >
        <img
          src={withBase('/assets/blur-photo.jpg')}
          alt="背景模糊示例背景图"
          className="absolute inset-0 size-full object-cover object-[center_44%]"
        />
        <Blur
          variant="backdrop"
          strength={liveStrength}
          disabled={!enabled}
          className="w-full max-w-[320px] p-6"
        >
          <strong className="mb-2 block text-step-16 font-medium text-text-0">背景模糊</strong>
          <p className="m-0 text-step-13 text-text-1">模糊背后的内容，保持卡片文字清晰。</p>
        </Blur>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Button 按钮                                                                */
/* -------------------------------------------------------------------------- */

const BUTTON_TYPE_ITEMS: readonly { variant: ButtonVariant; label: string }[] = [
  { variant: 'primary', label: '选中' },
  { variant: 'secondary', label: '未选中' },
  { variant: 'outline', label: '描边按钮' },
  { variant: 'ghost', label: '文字按钮' },
];

const BUTTON_SIZE_ITEMS: readonly { size: ButtonSize; label: string }[] = [
  { size: 'sm', label: '小按钮' },
  { size: 'md', label: '默认按钮' },
  { size: 'lg', label: '大按钮' },
];

function ButtonTypesExample() {
  return (
    <div className="demo-row">
      {BUTTON_TYPE_ITEMS.map(({ variant, label }) => (
        <Button key={variant} type="button" variant={variant}>
          {label}
        </Button>
      ))}
    </div>
  );
}

function ButtonSizesExample() {
  return (
    <div className="demo-row">
      {BUTTON_SIZE_ITEMS.map(({ size, label }) => (
        <Button key={size} type="button" variant="primary" size={size}>
          {label}
        </Button>
      ))}
    </div>
  );
}

function ButtonIconsExample() {
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState('点击按钮、下拉菜单或加载按钮体验交互。');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const triggerLoading = () => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    setLoading(true);
    setFeedback('正在加载…');
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setLoading(false);
      setFeedback('加载完成（演示）。');
    }, 900);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="demo-row">
        <Button
          type="button"
          variant="outline"
          icon={<RiAddLine size={16} />}
          onClick={() => setFeedback('已点击「新建项目」。')}
        >
          新建项目
        </Button>

        <Dropdown>
          <DropdownTrigger
            render={
              <Button
                type="button"
                variant="outline"
                className="gap-1 [&>svg]:transition-transform data-[popup-open]:[&>svg]:rotate-180"
              />
            }
          >
            <span>新建选项</span>
            <RiArrowDownSLine size={16} />
          </DropdownTrigger>
          <DropdownContent placement="bottom-start">
            <DropdownItem onClick={() => setFeedback('已选择「空白项目」。')}>空白项目</DropdownItem>
            <DropdownItem onClick={() => setFeedback('已选择「从模板创建」。')}>从模板创建</DropdownItem>
          </DropdownContent>
        </Dropdown>

        <Button
          type="button"
          variant="outline"
          loading={loading}
          icon={<RiLoader4Line size={16} />}
          onClick={triggerLoading}
        >
          {loading ? '加载中…' : '加载按钮'}
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="lg"
          aria-label="首页"
          icon={<RiHome5Line size={18} />}
          onClick={() => setFeedback('已点击「首页」。')}
        />

        <Button
          type="button"
          variant="outline"
          aria-label="添加"
          icon={<RiAddLine size={16} />}
          onClick={() => setFeedback('已点击「添加」。')}
        />
      </div>

      <p role="status" aria-live="polite" className="m-0 text-step-12 text-text-muted">
        {feedback}
      </p>
    </div>
  );
}

function ButtonStatesExample() {
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState('点击按钮体验交互。');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const triggerSave = () => {
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    setSaving(true);
    setFeedback('正在保存更改…');
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setSaving(false);
      setFeedback('更改已保存（演示）。');
    }, 1200);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="demo-row">
        <Button type="button" variant="primary" loading={saving} onClick={triggerSave}>
          {saving ? '保存中…' : '保存更改'}
        </Button>
        <Button type="button" variant="primary" disabled>
          主按钮禁用
        </Button>
      </div>
      <p role="status" aria-live="polite" className="m-0 text-step-12 text-text-muted">
        {feedback}
      </p>
    </div>
  );
}

function ButtonWideExample() {
  return (
    <div className="demo-row">
      <Button type="button" variant="primary" wide icon={<RiGoogleFill />}>
        使用 Google 登录
      </Button>
      <Button type="button" variant="outline" wide icon={<RiTiktokFill />}>
        使用抖音登录
      </Button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  IconButton 图标按钮                                                        */
/* -------------------------------------------------------------------------- */

const ICON_BUTTON_SIZES: readonly { size: ButtonSize; px: string }[] = [
  { size: 'xs', px: '28px' },
  { size: 'sm', px: '32px' },
  { size: 'md', px: '36px' },
  { size: 'lg', px: '40px' },
];

function IconButtonVariantsExample() {
  return (
    <div className="demo-row">
      <div className="flex flex-col items-center gap-2">
        <IconButton type="button" variant="primary" aria-label="添加" icon={<RiAddLine />} />
        <span className="font-mono text-step-11 text-text-muted">primary</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <IconButton type="button" variant="secondary" aria-label="搜索" icon={<RiSearchLine />} />
        <span className="font-mono text-step-11 text-text-muted">secondary</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <IconButton type="button" variant="outline" aria-label="编辑" icon={<RiEditLine />} />
        <span className="font-mono text-step-11 text-text-muted">outline</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <IconButton type="button" variant="ghost" aria-label="首页" icon={<RiHome5Line />} />
        <span className="font-mono text-step-11 text-text-muted">ghost</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <IconButton type="button" variant="danger" aria-label="删除" icon={<RiDeleteBinLine />} />
        <span className="font-mono text-step-11 text-text-muted">danger</span>
      </div>
    </div>
  );
}

function IconButtonSizesExample() {
  return (
    <div className="demo-row">
      {ICON_BUTTON_SIZES.map(({ size, px }) => (
        <div key={size} className="flex flex-col items-center gap-2">
          <IconButton
            type="button"
            variant="outline"
            size={size}
            aria-label={`添加音乐（${size}）`}
            icon={<RiMusic2Line />}
          />
          <span className="font-mono text-step-11 text-text-muted">
            {size} · {px}
          </span>
        </div>
      ))}
    </div>
  );
}

function IconButtonStatesExample() {
  return (
    <div className="demo-row">
      <div className="flex flex-col items-center gap-2">
        <IconButton
          type="button"
          variant="outline"
          data-preview-state="hover"
          aria-label="悬停态"
          icon={<RiMusic2Line />}
        />
        <span className="text-step-11 text-text-muted">悬停</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <IconButton
          type="button"
          variant="outline"
          data-preview-state="active"
          aria-label="按下态"
          icon={<RiMusic2Line />}
        />
        <span className="text-step-11 text-text-muted">按下</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <IconButton
          type="button"
          variant="outline"
          data-preview-state="focus"
          aria-label="聚焦态"
          icon={<RiMusic2Line />}
        />
        <span className="text-step-11 text-text-muted">聚焦</span>
      </div>
      <div className="flex flex-col items-center gap-2">
        <IconButton
          type="button"
          variant="outline"
          disabled
          aria-label="禁用态"
          icon={<RiMusic2Line />}
        />
        <span className="text-step-11 text-text-muted">禁用</span>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Typography 排版                                                            */
/* -------------------------------------------------------------------------- */

const TYPOGRAPHY_LONG_COPY =
  '设计系统将可复用的色彩、字阶、圆角、间距变量与无障碍组件沉淀为单一事实源，帮助设计与工程团队在不同产品界面中保持一致的视觉秩序与交互反馈。当段落信息较长且页面空间有限时，可以通过行数截断与右侧操控按钮按需展开阅读，既保持整体版面的呼吸感，又不丢失完整上下文说明，也便于团队随着业务演进持续回顾和更新设计规范。';

function TypographyTextExample() {
  return (
    <Space direction="vertical" size="md">
      <Space size="md" wrap>
        <Text>默认文本</Text>
        <Text tone="secondary">次要文本</Text>
        <Text tone="success">成功文本</Text>
        <Text tone="warning">警告文本</Text>
        <Text tone="danger">危险文本</Text>
        <Text disabled>禁用文本</Text>
      </Space>

      <Space size="md" wrap>
        <Text strong>加粗文本</Text>
        <Text italic>斜体文本</Text>
        <Text underline>下划线文本</Text>
        <Text delete>删除线文本</Text>
        <Text code>Code snippet</Text>
        <Text kbd>⌘K</Text>
      </Space>

      <Space size="md" wrap>
        <Link href="#typography-inherit" onClick={(event) => event.preventDefault()}>
          默认继承色链接（悬停显示下划线）
        </Link>
        <Link href="#typography-link" tone="link" onClick={(event) => event.preventDefault()}>
          链接色超链接（tone=&quot;link&quot;）
        </Link>
        <Link href="#typography-disabled" disabled>
          禁用链接
        </Link>
      </Space>
    </Space>
  );
}

function TypographyParagraphExample() {
  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-1.5">
        <Title level={4}>默认段落（body · 1.5）</Title>
        <Paragraph spacing="body">
          OpenDesign 段落组件默认将阅读宽度收敛在 76ch 以内，并以 1.5 的行高承载正文说明与产品文案，确保桌面端与移动端都拥有稳定的视线换行节奏。
        </Paragraph>
      </section>

      <section className="flex flex-col gap-1.5">
        <Title level={4}>次要说明（tone=&quot;secondary&quot;）</Title>
        <Paragraph tone="secondary" spacing="body">
          辅助说明、注释与补充背景可使用 secondary 语义色，在降低视觉权重的同时保留深浅色主题下的清晰可读性。
        </Paragraph>
      </section>

      <section className="flex flex-col gap-1.5">
        <Title level={4}>紧凑行高（tight · 1.25）</Title>
        <Paragraph spacing="tight">
          适用于空间紧凑的侧边面板、卡片摘要与多行元信息，在有限垂直高度中保持工整密排。
        </Paragraph>
      </section>

      <section className="flex flex-col gap-1.5">
        <Title level={4}>长文行高（prose · 1.7）</Title>
        <Paragraph spacing="prose">
          面向设计规范、发布日志与长篇技术说明，适度拉开行间留白，减少连续阅读时的视觉疲劳。
        </Paragraph>
      </section>
    </div>
  );
}

function TypographyEllipsisExample() {
  return (
    <Paragraph
      ellipsis={{
        rows: 2,
        expandable: true,
        expandLabel: '展开文本',
        collapseLabel: '收起文本',
      }}
    >
      {TYPOGRAPHY_LONG_COPY}
    </Paragraph>
  );
}

/* -------------------------------------------------------------------------- */
/*  Alert 警告提示                                                             */
/* -------------------------------------------------------------------------- */

const ALERT_TYPE_ITEMS: readonly { variant: AlertVariant; description: string }[] = [
  { variant: 'info', description: '项目更新可在活动记录中查看。' },
  { variant: 'success', description: '文件已成功上传。' },
  { variant: 'warning', description: '当前修改尚未保存。' },
  { variant: 'error', description: '文件上传失败，请重试。' },
];

const ALERT_CLOSABLE_ITEMS: readonly {
  id: string;
  label: string;
  variant: AlertVariant;
  title?: string;
  description: string;
}[] = [
  {
    id: 'info',
    label: '信息提示',
    variant: 'info',
    description: '项目更新可在活动记录中查看。',
  },
  {
    id: 'success',
    label: '成功提示',
    variant: 'success',
    description: '文件已成功上传。',
  },
  {
    id: 'warning',
    label: '未保存警告',
    variant: 'warning',
    title: '有未保存的修改',
    description: '当前修改尚未保存。',
  },
  {
    id: 'error',
    label: '上传失败',
    variant: 'error',
    title: '上传失败',
    description: '文件上传失败，请重试。',
  },
];

function AlertBasicExample() {
  return <Alert variant="info" description="项目设置会在当前工作区生效。" />;
}

function AlertTypesExample() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {ALERT_TYPE_ITEMS.map(({ variant, description }) => (
        <Alert key={variant} variant={variant} description={description} />
      ))}
    </div>
  );
}

function AlertActionsExample() {
  const [closedIds, setClosedIds] = useState<string[]>([]);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const dismiss = (id: string) => {
    setClosedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const restore = () => {
    setClosedIds([]);
    setActionNotice('已恢复全部提示。');
  };

  return (
    <div className="flex flex-col items-start gap-3">
      {!closedIds.includes('activity') ? (
        <Alert
          variant="info"
          description="有新的项目活动。"
          action={
            <button
              type="button"
              className={alertActionClasses}
              onClick={() => setActionNotice('已点击「查看」：打开项目活动记录。')}
            >
              查看
            </button>
          }
          closable
          closeLabel="关闭提示：有新的项目活动。"
          onClose={() => {
            dismiss('activity');
            setActionNotice('已关闭「项目活动」提示。');
          }}
        />
      ) : null}

      {!closedIds.includes('invite') ? (
        <Alert
          variant="info"
          title="项目邀请"
          description="你收到了一条协作邀请。"
          action={
            <button
              type="button"
              className={alertActionClasses}
              onClick={() => setActionNotice('已点击「查看」：打开协作邀请详情。')}
            >
              查看
            </button>
          }
          closable
          closeLabel="关闭提示：项目邀请"
          onClose={() => {
            dismiss('invite');
            setActionNotice('已关闭「项目邀请」提示。');
          }}
        />
      ) : null}

      {closedIds.length > 0 || actionNotice ? (
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {closedIds.length > 0 ? (
            <Button type="button" size="sm" variant="outline" onClick={restore}>
              恢复已关闭的提示
            </Button>
          ) : null}
          {actionNotice ? (
            <span role="status" aria-live="polite" className="text-step-12 text-text-2">
              {actionNotice}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function AlertNoIconExample() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Alert variant="info" showIcon={false} compact description="项目更新可在活动记录中查看。" />
      <Alert variant="success" showIcon={false} compact description="文件已成功上传。" />
      <Alert
        variant="warning"
        showIcon={false}
        title="有未保存的修改"
        description="当前修改尚未保存。"
      />
      <Alert
        variant="error"
        showIcon={false}
        title="上传失败"
        description="文件上传失败，请重试。"
      />
    </div>
  );
}

function AlertWithTitleExample() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Alert variant="info" title="项目更新" description="项目更新可在活动记录中查看。" />
      <Alert variant="success" title="上传成功" description="文件已成功上传。" />
      <Alert variant="warning" title="有未保存的修改" description="当前修改尚未保存。" />
      <Alert variant="error" title="上传失败" description="文件上传失败，请重试。" />
    </div>
  );
}

function AlertClosableExample() {
  const [closedIds, setClosedIds] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const visibleItems = ALERT_CLOSABLE_ITEMS.filter((item) => !closedIds.includes(item.id));

  const handleClose = (id: string, label: string) => {
    setClosedIds((prev) => {
      const next = prev.includes(id) ? prev : [...prev, id];
      const remaining = ALERT_CLOSABLE_ITEMS.length - next.length;
      setStatusMessage(
        remaining === 0
          ? `已关闭「${label}」，全部提示均已关闭。`
          : `已关闭「${label}」（剩余 ${remaining} 条）。`,
      );
      return next;
    });
  };

  const handleRestore = () => {
    setClosedIds([]);
    setStatusMessage('已恢复全部可关闭提示。');
  };

  return (
    <div className="flex flex-col items-start gap-3">
      {visibleItems.length > 0 ? (
        <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
          {visibleItems.map((item) => (
            <Alert
              key={item.id}
              variant={item.variant}
              title={item.title}
              description={item.description}
              closable
              closeLabel={`关闭提示：${item.title ?? item.description}`}
              onClose={() => handleClose(item.id, item.label)}
            />
          ))}
        </div>
      ) : (
        <p className="m-0 text-step-13 text-text-2">当前示例中的所有提示均已关闭。</p>
      )}

      {closedIds.length > 0 || statusMessage ? (
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {closedIds.length > 0 ? (
            <Button type="button" size="sm" variant="outline" onClick={handleRestore}>
              恢复已关闭的提示
            </Button>
          ) : null}
          {statusMessage ? (
            <span role="status" aria-live="polite" className="text-step-12 text-text-2">
              {statusMessage}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Slider 滑块                                                                */
/* -------------------------------------------------------------------------- */

function SliderBasicExample() {
  const [preview, setPreview] = useState(40);
  const [committed, setCommitted] = useState(40);

  return (
    <div className="range-demo">
      <div className="range-label">
        <span>不透明度</span>
        <output aria-label="不透明度实时预览" className="font-mono text-text-0 tabular-nums">
          {preview}%
        </output>
      </div>
      <Slider
        label="不透明度"
        min={0}
        max={100}
        step={1}
        value={committed}
        onPreview={setPreview}
        onCommit={(next) => {
          setCommitted(next);
          setPreview(next);
        }}
      />
      <div className="mt-3 flex items-center justify-between gap-3 text-step-12 text-text-2">
        <span className="tabular-nums">实时预览（onPreview）：{preview}%</span>
        <span className="tabular-nums">已提交（onCommit）：{committed}%</span>
      </div>
    </div>
  );
}

function SliderStepAndDisabledExample() {
  const [stepPreview, setStepPreview] = useState(50);
  const [stepValue, setStepValue] = useState(50);
  const [scalePreview, setScalePreview] = useState(7.5);
  const [scaleValue, setScaleValue] = useState(7.5);

  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <div>
        <div className="range-label">
          <span>采样步进（0–100，step=10）</span>
          <output className="font-mono text-text-0 tabular-nums">{stepPreview}%</output>
        </div>
        <Slider
          label="采样步进"
          min={0}
          max={100}
          step={10}
          value={stepValue}
          onPreview={setStepPreview}
          onCommit={(next) => {
            setStepValue(next);
            setStepPreview(next);
          }}
        />
      </div>

      <div>
        <div className="range-label">
          <span>引导系数（1–10，step=0.5）</span>
          <output className="font-mono text-text-0 tabular-nums">{scalePreview.toFixed(1)}</output>
        </div>
        <Slider
          label="引导系数"
          min={1}
          max={10}
          step={0.5}
          value={scaleValue}
          onPreview={setScalePreview}
          onCommit={(next) => {
            setScaleValue(next);
            setScalePreview(next);
          }}
        />
      </div>

      <div className="opacity-55">
        <div className="range-label">
          <span>禁用状态（只读锁定）</span>
          <output className="font-mono text-text-2 tabular-nums">60%</output>
        </div>
        <Slider
          label="禁用的不透明度滑块"
          min={0}
          max={100}
          step={1}
          value={60}
          disabled
          onCommit={() => {}}
        />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*  Docs Registry Export                                                      */
/* -------------------------------------------------------------------------- */

export const generalAndFeedbackDocs: Record<
  'button' | 'icon-button' | 'typography' | 'blur' | 'alert' | 'slider',
  ComponentDocs
> = {
  blur: {
    icon: 'eye-line',
    label: '模糊效果',
    tag: '基础组件',
    summary: '通过渐进式模糊与背景模糊，让图像自然过渡到清晰的文字信息。',
    usage: ['在图片底部渐进模糊背景，突出文字信息，或为浮层提供背景模糊效果。'],
    Preview: BlurDemo,
    code: blurCode.trim(),
    migration:
      '用 Blur 替代手写的 backdrop-filter 与多层 linear-gradient 遮罩，复用语义化的光学压暗层、圆角裁剪与深浅色表面变量。',
    examples: [
      {
        id: 'progressive',
        title: '渐进式模糊',
        stage: 'bleed',
        Demo: BlurProgressiveExample,
        code: `import { Blur } from 'open-design-ui/blur';

export function ProgressiveBlurCard() {
  return (
    <figure
      className="relative isolate m-0 h-[380px] overflow-hidden rounded-2xl bg-surface"
      style={{ clipPath: 'inset(0 round var(--r4))' }}
    >
      <img
        src="/assets/blur-photo.jpg"
        alt="渐进式模糊背景示例"
        className="block size-full object-cover object-[center_44%]"
      />
      <Blur
        variant="progressive"
        direction="bottom"
        intensity="md"
        gradientScrim
        className="absolute inset-0 flex flex-col justify-end p-6 sm:p-8"
      >
        <span className="block text-[clamp(28px,5vw,48px)] leading-[1.1] font-semibold tracking-[-1px] text-(--od-overlay-ink)">
          OpenDesign
        </span>
        <span className="mt-2 block text-step-14 leading-relaxed text-(--od-overlay-ink)/90">
          让设计意图清晰可见
        </span>
      </Blur>
    </figure>
  );
}`,
      },
      {
        id: 'backdrop',
        title: '背景模糊',
        description: '背景随强度变化，前景文字保持清晰。',
        stage: 'block',
        Demo: BlurBackdropExample,
        code: `import { useState } from 'react';
import { Blur } from 'open-design-ui/blur';
import { Slider } from 'open-design-ui/slider';

export function BackdropBlurCard() {
  const [strength, setStrength] = useState(8);
  const [enabled, setEnabled] = useState(true);

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-5">
        <div className="flex items-center gap-3 text-step-13 text-text-1">
          <span>模糊强度</span>
          <Slider
            label="模糊强度"
            min={0}
            max={20}
            step={1}
            value={strength}
            disabled={!enabled}
            onPreview={setStrength}
            onCommit={setStrength}
            className="w-36"
          />
          <output className="font-mono text-step-12 tabular-nums">{strength}px</output>
        </div>
        <label className="inline-flex items-center gap-2 text-step-13 text-text-1">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(e) => setEnabled(e.target.checked)}
          />
          启用模糊
        </label>
      </div>

      <div
        className="relative isolate grid min-h-[260px] place-items-center overflow-hidden rounded-2xl border border-border p-8"
        style={{ clipPath: 'inset(0 round var(--r4))' }}
      >
        <img
          src="/assets/blur-photo.jpg"
          alt="背景模糊示例背景图"
          className="absolute inset-0 size-full object-cover object-[center_44%]"
        />
        <Blur
          variant="backdrop"
          strength={strength}
          disabled={!enabled}
          className="w-full max-w-[320px] p-6"
        >
          <strong className="mb-2 block text-step-16 font-medium text-text-0">背景模糊</strong>
          <p className="m-0 text-step-13 text-text-1">模糊背后的内容，保持卡片文字清晰。</p>
        </Blur>
      </div>
    </div>
  );
}`,
      },
    ],
    props: [
      ['variant', '"backdrop" | "progressive"', '"backdrop"', '选择统一毛玻璃背景模糊或 6 层渐进式边缘模糊。'],
      ['intensity', '"sm" | "md" | "lg"', '"md"', '预设模糊强度：backdrop 模式为 4 / 8 / 16px，progressive 模式峰值为 12 / 24 / 48px。'],
      ['strength', 'number', '—', '显式像素模糊半径；传入时覆盖 intensity 预设。'],
      ['direction', '"top" | "bottom" | "left" | "right"', '"bottom"', '渐进式模糊与渐变遮罩增强的边缘方向。'],
      ['layers', 'number', '6', '渐进模式下的遮罩层数（范围 2–8，默认 6 层 1/2/4/8/16/24px）。'],
      ['gradientScrim', 'boolean', 'true（渐进模式）', '在渐进式模糊上叠加深色光学渐变，保障叠加文字的对比度。'],
      ['bordered', 'boolean', 'true（backdrop）/ false（progressive）', '是否为模糊容器添加语义细边框。'],
      ['disabled', 'boolean', 'false', '禁用模糊滤镜，同时保留容器布局与半透明底色。'],
    ],
    guidance: [
      '在摄影图片或高对比背景上叠加文字时，建议保持 gradientScrim 开启以满足 WCAG AA 可读对比度。',
      '在长列表或高频滚动区域使用渐进式模糊时，建议将 layers 控制在 4–6 层以保持流畅帧率。',
      '可通过 disabled 动态关闭背景模糊滤镜，避免销毁重建容器导致的闪烁。',
    ],
  },

  button: {
    icon: 'cursor-line',
    label: '按钮',
    tag: '基础组件',
    summary: '主按钮、次按钮、描边按钮与文字按钮，包含多档尺寸、图标、加载及禁用状态。',
    usage: [
      '标记了一个（或封装一组）操作命令，响应用户点击行为，触发相应的业务逻辑。',
      '同一操作区域内建议仅保留一个主按钮（primary），其余操作使用次按钮、描边按钮或文字按钮区分主次。',
    ],
    Preview: ButtonDemo,
    code: buttonCode.trim(),
    migration:
      '将现有操作按钮映射到对应的 Button variant 与 size，保留原生 type（尤其是表单中的 submit）、加载与禁用逻辑，以及可见或无障碍名称。',
    examples: [
      {
        id: 'types',
        title: '按钮类型',
        description: '主按钮、次按钮、描边按钮与文字按钮，按操作权重区分视觉层级。',
        Demo: ButtonTypesExample,
        code: `import { Button } from 'open-design-ui/button';

export function ButtonTypes() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button type="button" variant="primary">选中</Button>
      <Button type="button" variant="secondary">未选中</Button>
      <Button type="button" variant="outline">描边按钮</Button>
      <Button type="button" variant="ghost">文字按钮</Button>
    </div>
  );
}`,
      },
      {
        id: 'sizes',
        title: '按钮尺寸',
        description: '提供 sm、md、lg 三档响应胶囊高度（另保留 xs 供紧凑工具栏使用）。',
        Demo: ButtonSizesExample,
        code: `import { Button } from 'open-design-ui/button';

export function ButtonSizes() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button type="button" variant="primary" size="sm">小按钮</Button>
      <Button type="button" variant="primary" size="md">默认按钮</Button>
      <Button type="button" variant="primary" size="lg">大按钮</Button>
    </div>
  );
}`,
      },
      {
        id: 'with-icons',
        title: '图标按钮',
        description: '结合前置图标、下拉选项菜单、点击加载态与纯图标圆形按钮（只传 icon 与 aria-label）。',
        Demo: ButtonIconsExample,
        code: `import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import {
  Dropdown,
  DropdownContent,
  DropdownItem,
  DropdownTrigger,
} from 'open-design-ui/dropdown';
import {
  RiAddLine,
  RiArrowDownSLine,
  RiHome5Line,
  RiLoader4Line,
} from 'open-design-ui/icons';

export function ButtonWithIcons() {
  const [loading, setLoading] = useState(false);

  const handleLoad = () => {
    setLoading(true);
    setTimeout(() => setLoading(false), 900);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button type="button" variant="outline" icon={<RiAddLine size={16} />}>
        新建项目
      </Button>
      <Dropdown>
        <DropdownTrigger render={<Button type="button" variant="outline" className="gap-1" />}>
          <span>新建选项</span>
          <RiArrowDownSLine size={16} />
        </DropdownTrigger>
        <DropdownContent placement="bottom-start">
          <DropdownItem>空白项目</DropdownItem>
          <DropdownItem>从模板创建</DropdownItem>
        </DropdownContent>
      </Dropdown>
      <Button
        type="button"
        variant="outline"
        loading={loading}
        icon={<RiLoader4Line size={16} />}
        onClick={handleLoad}
      >
        {loading ? '加载中…' : '加载按钮'}
      </Button>
      <Button type="button" variant="ghost" size="lg" aria-label="首页" icon={<RiHome5Line size={18} />} />
      <Button type="button" variant="outline" aria-label="添加" icon={<RiAddLine size={16} />} />
    </div>
  );
}`,
      },
      {
        id: 'states',
        title: '按钮状态',
        description: '交互式保存加载态与禁用态，确保状态反馈和键盘焦点清晰可辨。',
        Demo: ButtonStatesExample,
        code: `import { useState } from 'react';
import { Button } from 'open-design-ui/button';

export function ButtonStates() {
  const [saving, setSaving] = useState(false);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => setSaving(false), 1200);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button type="button" variant="primary" loading={saving} onClick={handleSave}>
        {saving ? '保存中…' : '保存更改'}
      </Button>
      <Button type="button" variant="primary" disabled>
        主按钮禁用
      </Button>
    </div>
  );
}`,
      },
      {
        id: 'wide',
        title: '宽版按钮',
        description: '启用 wide 预设呈现 224px × 48px 宽版胶囊按钮，适用于登录入口与核心行动号召。',
        Demo: ButtonWideExample,
        code: `import { Button } from 'open-design-ui/button';
import { RiGoogleFill, RiTiktokFill } from 'open-design-ui/icons';

export function WideButtons() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button type="button" variant="primary" wide icon={<RiGoogleFill />}>
        使用 Google 登录
      </Button>
      <Button type="button" variant="outline" wide icon={<RiTiktokFill />}>
        使用抖音登录
      </Button>
    </div>
  );
}`,
      },
    ],
    props: [
      ['variant', '"primary" | "secondary" | "outline" | "ghost" | "plain" | "danger"', '"secondary"', '主按钮、次按钮、描边与文字按钮为核心类型；plain 保留无样式焦点环，danger 仅为历史兼容保留。'],
      ['size', '"sm" | "md" | "lg" | "xs"', '"md"', '响应胶囊高度：sm（36/32px）、md（40/36px）、lg（44/40px），另保留 xs（28px）供紧凑工具栏使用；仅传 icon 无文案时自动切换为正圆尺寸。'],
      ['wide', 'boolean', 'false', '启用 224px × 48px 宽版 CTA 按钮布局，前置图标自动放大至 18px。'],
      ['type', '"button" | "submit" | "reset"', '浏览器默认', '常规按钮请显式指定 type="button"，表单提交使用 type="submit"。'],
      ['icon', 'ReactNode', '—', '前置图标插槽；仅传 icon 不传 children 时自动渲染为纯图标圆形按钮（须同时提供 aria-label）。'],
      ['loading', 'boolean', 'false', '显示旋转加载指示器，设置 aria-busy="true" 并禁用点击。'],
      ['disabled', 'boolean', 'false', '禁用原生按钮激活并应用禁用态语义变量。'],
      ['data-preview-state', '"hover" | "active" | "focus"', '—', '仅用于视觉审查，强制展示悬停、按下或聚焦状态。'],
    ],
    guidance: [
      '按钮文案应直接说明结果（例如「保存更改」「新建项目」），减少含糊的「确认/提交」。',
      '通过 Tab 聚焦按钮后，按 Enter 或 Space 均可触发点击事件。',
      '纯图标操作直接使用 <Button icon={...} aria-label="..." />；历史 IconButton 已标记弃用，仅作向后兼容保留。',
    ],
  },

  'icon-button': {
    icon: 'music-2-line',
    label: '图标按钮（已弃用）',
    tag: '已弃用',
    summary: '已弃用：请改用 Button 的纯图标模式（<Button icon={...} aria-label="..." />）。此子路径仅保留给存量业务平滑兼容，将在下个大版本移除。',
    usage: [
      '新代码请直接使用 <Button variant="ghost" icon={<RiHome5Line />} aria-label="首页" />，无需单独引入 open-design-ui/icon-button。',
      '存量 IconButton 调用仍保持完整兼容，可在后续版本迭代中逐步替换为 Button。',
    ],
    Preview: IconButtonDemo,
    code: iconButtonCode.trim(),
    migration:
      '迁移纯图标按钮时保留原有图标、aria-label、悬浮提示、禁用态与原生按钮点击行为。',
    examples: [
      {
        id: 'variants',
        title: '按钮类型',
        description: '支持 primary、secondary、outline、ghost 与 danger 五种语义变体。',
        Demo: IconButtonVariantsExample,
        code: `import { IconButton } from 'open-design-ui/icon-button';
import {
  RiAddLine,
  RiDeleteBinLine,
  RiEditLine,
  RiHome5Line,
  RiSearchLine,
} from 'open-design-ui/icons';

export function IconButtonVariants() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <IconButton type="button" variant="primary" aria-label="添加" icon={<RiAddLine />} />
      <IconButton type="button" variant="secondary" aria-label="搜索" icon={<RiSearchLine />} />
      <IconButton type="button" variant="outline" aria-label="编辑" icon={<RiEditLine />} />
      <IconButton type="button" variant="ghost" aria-label="首页" icon={<RiHome5Line />} />
      <IconButton type="button" variant="danger" aria-label="删除" icon={<RiDeleteBinLine />} />
    </div>
  );
}`,
      },
      {
        id: 'sizes',
        title: '按钮尺寸',
        description: '提供 xs（28px）、sm（32px）、md（36px）与 lg（40px）四档正圆尺寸。',
        Demo: IconButtonSizesExample,
        code: `import { IconButton } from 'open-design-ui/icon-button';
import { RiMusic2Line } from 'open-design-ui/icons';

export function IconButtonSizes() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <IconButton type="button" variant="outline" size="xs" aria-label="添加音乐（超小）" icon={<RiMusic2Line />} />
      <IconButton type="button" variant="outline" size="sm" aria-label="添加音乐（小）" icon={<RiMusic2Line />} />
      <IconButton type="button" variant="outline" size="md" aria-label="添加音乐（默认）" icon={<RiMusic2Line />} />
      <IconButton type="button" variant="outline" size="lg" aria-label="添加音乐（大）" icon={<RiMusic2Line />} />
    </div>
  );
}`,
      },
      {
        id: 'states',
        title: '交互状态',
        description: '并排展示悬停、按下、聚焦与禁用四种状态，便于校验圆形边界与焦点环对比度。',
        Demo: IconButtonStatesExample,
        code: `import { IconButton } from 'open-design-ui/icon-button';
import { RiMusic2Line } from 'open-design-ui/icons';

export function IconButtonStates() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <IconButton type="button" variant="outline" data-preview-state="hover" aria-label="悬停态" icon={<RiMusic2Line />} />
      <IconButton type="button" variant="outline" data-preview-state="active" aria-label="按下态" icon={<RiMusic2Line />} />
      <IconButton type="button" variant="outline" data-preview-state="focus" aria-label="聚焦态" icon={<RiMusic2Line />} />
      <IconButton type="button" variant="outline" disabled aria-label="禁用态" icon={<RiMusic2Line />} />
    </div>
  );
}`,
      },
    ],
    props: [
      ['icon', 'ReactNode', '必填', '显示在圆形按钮内部的图标元素。'],
      ['aria-label', 'string', '必填', '为读屏器与辅助技术提供操作名称。'],
      ['variant', '"primary" | "secondary" | "outline" | "danger" | "ghost" | "plain"', '"ghost"', '设置视觉强调级别；plain 保留宿主容器样式并维持键盘焦点环。'],
      ['size', '"xs" | "sm" | "md" | "lg"', '"md"', '设置圆形按钮直径为 28px / 32px / 36px / 40px。'],
      ['disabled', 'boolean', 'false', '禁用原生按钮激活并切换为禁用态样式。'],
      ['data-preview-state', '"hover" | "active" | "focus"', '—', '仅用于视觉审查，强制展示悬停、按下或聚焦样式。'],
    ],
    guidance: [
      '用具体动词短语命名 aria-label（如「静音音频」「添加音乐」）；两态开关请配合 aria-pressed 使用。',
      '工具栏内的纯图标按钮应始终传入 type="button"，聚焦后支持 Enter 与 Space 激活。',
    ],
  },

  typography: {
    icon: 'font-size',
    label: '排版',
    tag: '基础组件',
    summary: '排版组件用于展示标题、段落、文本内容与超链接，统一 OpenDesign 字阶、行高与省略展开交互。',
    usage: [
      '当需要展示标题、段落、列表内容时使用，如文章/博客/日志的文本样式。',
      '当需要一列基于文本的基础操作时，如拷贝/省略/可编辑。',
    ],
    Preview: TypographyDemo,
    code: typographyCode.trim(),
    migration:
      '使用 Typography.Title、Paragraph、Text 与 Link 替代原生标题、段落、行内代码与链接样式，自动继承 OpenDesign 字阶、行高与深浅色语义前景色。',
    examples: [
      {
        id: 'text',
        title: '文本',
        description: '不同样式的文本以及超链接组件。',
        stage: 'block',
        Demo: TypographyTextExample,
        code: `import { Space } from 'open-design-ui/space';
import { Link, Text } from 'open-design-ui/typography';

export function TypographyText() {
  return (
    <Space direction="vertical" size="md">
      <Space size="md" wrap>
        <Text>默认文本</Text>
        <Text tone="secondary">次要文本</Text>
        <Text tone="success">成功文本</Text>
        <Text tone="warning">警告文本</Text>
        <Text tone="danger">危险文本</Text>
        <Text disabled>禁用文本</Text>
      </Space>
      <Space size="md" wrap>
        <Text strong>加粗文本</Text>
        <Text italic>斜体文本</Text>
        <Text underline>下划线文本</Text>
        <Text delete>删除线文本</Text>
        <Text code>Code snippet</Text>
        <Text kbd>⌘K</Text>
      </Space>
      <Space size="md" wrap>
        <Link href="#inherit">默认继承色链接（悬停显示下划线）</Link>
        <Link href="#link" tone="link">链接色超链接（tone="link"）</Link>
        <Link href="#disabled" disabled>禁用链接</Link>
      </Space>
    </Space>
  );
}`,
      },
      {
        id: 'paragraph',
        title: '段落',
        description: '文本段落样式，默认保持 76ch 舒适阅读行宽，并支持常规、紧凑与长文行高节奏。',
        stage: 'block',
        Demo: TypographyParagraphExample,
        code: `import { Paragraph, Title } from 'open-design-ui/typography';

export function TypographyParagraphs() {
  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-1.5">
        <Title level={4}>默认段落（body · 1.5）</Title>
        <Paragraph spacing="body">
          OpenDesign 段落组件默认将阅读宽度收敛在 76ch 以内，并以 1.5 的行高承载正文说明与产品文案。
        </Paragraph>
      </section>
      <section className="flex flex-col gap-1.5">
        <Title level={4}>次要说明（tone="secondary"）</Title>
        <Paragraph tone="secondary" spacing="body">
          辅助说明与注释可使用 secondary 语义色，在降低视觉权重的同时保留清晰可读性。
        </Paragraph>
      </section>
      <section className="flex flex-col gap-1.5">
        <Title level={4}>紧凑行高（tight · 1.25）</Title>
        <Paragraph spacing="tight">
          适用于空间紧凑的侧边面板、卡片摘要与多行元信息。
        </Paragraph>
      </section>
      <section className="flex flex-col gap-1.5">
        <Title level={4}>长文行高（prose · 1.7）</Title>
        <Paragraph spacing="prose">
          面向设计规范与长篇技术说明，适度拉开行间留白以减轻连续阅读疲劳。
        </Paragraph>
      </section>
    </div>
  );
}`,
      },
      {
        id: 'ellipsis',
        title: '文本省略 · 操控按钮',
        description: '使用箭头展开或收起长段落。',
        stage: 'block',
        Demo: TypographyEllipsisExample,
        code: `import { Paragraph } from 'open-design-ui/typography';

export function ExpandableParagraph() {
  return (
    <Paragraph
      ellipsis={{
        rows: 2,
        expandable: true,
        expandLabel: '展开文本',
        collapseLabel: '收起文本',
      }}
    >
      设计系统将可复用的色彩、字阶、圆角、间距变量与无障碍组件沉淀为单一事实源，帮助设计与工程团队在不同产品界面中保持一致的视觉秩序与交互反馈。当段落信息较长且页面空间有限时，可以通过行数截断与右侧操控按钮按需展开阅读。
    </Paragraph>
  );
}`,
      },
    ],
    props: [
      ['Title.level', '1 | 2 | 3 | 4 | 5', '1', '渲染 h1–h5 语义标题，映射到 --T7、--T6、--T5、--T3、--T2 字阶。'],
      ['Text.tone / Paragraph.tone', '"default" | "secondary" | "muted" | "accent" | "success" | "warning" | "danger"', '"default"', '应用深浅色主题均达标的语义前景色。'],
      ['Text.size', '"xs" | "sm" | "md" | "lg"', '"md"', '设置行内字号阶梯（12 / 13 / 14 / 16px）。'],
      ['Text 格式属性', 'strong | italic | underline | delete | code | kbd | disabled | ellipsis', 'false', '组合语义化格式标签（加粗、斜体、下划线、删除线、胶囊代码、按键帽与截断）。'],
      ['Paragraph.spacing', '"tight" | "body" | "prose"', '"body"', '应用 --od-leading-tight（1.25）、body（1.5）或 prose（1.7）行高节奏。'],
      ['Paragraph.ellipsis', 'boolean | ParagraphEllipsisConfig', 'false', '单行截断、多行省略（rows），或通过 expandable 开启展开/收起操控按钮。'],
      ['Link.tone', '"inherit" | "link" | TypographyTone', '"inherit"', '默认继承父级文本色并在悬停时显示下划线；设为 "link" 使用链接蓝。'],
      ['Link.disabled / data-preview-state', 'boolean / "hover" | "active" | "focus"', 'false / —', '安全禁用链接跳转并暴露 aria-disabled，或强制预览悬停/按下/聚焦态。'],
    ],
    guidance: [
      '页面标题应保持 h1 至 h5 逻辑层级连贯，不要仅为了字号大小跳级使用；如需视觉覆盖可通过 className 调整。',
      'Paragraph 默认通过 max-w-[76ch] 控制单行长度，提升宽屏阅读舒适度。',
      'Link 在 target="_blank" 时会自动补齐 rel="noopener noreferrer"，并完整配对悬停、按下与键盘聚焦可见样式。',
    ],
  },

  alert: {
    icon: 'eye-line',
    label: '警告提示',
    tag: '基础组件',
    summary: '在页面内展示需要关注的信息，包含信息、成功、警告和错误四种状态。',
    usage: [
      '当某个页面需要向用户显示警告、结果反馈或重要提示信息时使用。',
      '非浮层的静态展现形式，始终清晰呈现在内容流中，可按需搭配标题、操作按钮或关闭图标。',
    ],
    Preview: AlertDemo,
    code: alertCode.trim(),
    migration:
      '用 Alert 替代业务内的自定义提示横幅：将语义色调映射到 variant，保持 warning/error 的 role="alert" 与 info/success 的 role="status"，并为可关闭提示补充明确的 closeLabel。',
    examples: [
      {
        id: 'basic',
        title: '基本用法',
        description: '在页面内展示需要关注的简短信息。',
        stage: 'block',
        Demo: AlertBasicExample,
        code: `import { Alert } from 'open-design-ui/alert';

export function BasicAlert() {
  return <Alert variant="info" description="项目设置会在当前工作区生效。" />;
}`,
      },
      {
        id: 'types',
        title: '不同类型',
        description: '按消息用途区分信息、成功、警告和错误。',
        stage: 'block',
        Demo: AlertTypesExample,
        code: `import { Alert } from 'open-design-ui/alert';

export function AlertTypes() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Alert variant="info" description="项目更新可在活动记录中查看。" />
      <Alert variant="success" description="文件已成功上传。" />
      <Alert variant="warning" description="当前修改尚未保存。" />
      <Alert variant="error" description="文件上传失败，请重试。" />
    </div>
  );
}`,
      },
      {
        id: 'actions',
        title: '操作项',
        description: '通过 action 插槽与 alertActionClasses 添加胶囊操作按钮，并支持同时关闭提示。',
        stage: 'block',
        Demo: AlertActionsExample,
        code: `import { Alert, alertActionClasses } from 'open-design-ui/alert';

export function AlertWithActions() {
  return (
    <div className="flex flex-col items-start gap-3">
      <Alert
        variant="info"
        description="有新的项目活动。"
        action={
          <button type="button" className={alertActionClasses} onClick={() => {}}>
            查看
          </button>
        }
        closable
        closeLabel="关闭提示：有新的项目活动。"
      />
      <Alert
        variant="info"
        title="项目邀请"
        description="你收到了一条协作邀请。"
        action={
          <button type="button" className={alertActionClasses} onClick={() => {}}>
            查看
          </button>
        }
        closable
        closeLabel="关闭提示：项目邀请"
      />
    </div>
  );
}`,
      },
      {
        id: 'no-icon',
        title: '不含图标',
        description: '在消息本身已说明状态时，可以省略图标。',
        stage: 'block',
        Demo: AlertNoIconExample,
        code: `import { Alert } from 'open-design-ui/alert';

export function IconlessAlerts() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Alert variant="info" showIcon={false} compact description="项目更新可在活动记录中查看。" />
      <Alert variant="success" showIcon={false} compact description="文件已成功上传。" />
      <Alert variant="warning" showIcon={false} title="有未保存的修改" description="当前修改尚未保存。" />
      <Alert variant="error" showIcon={false} title="上传失败" description="文件上传失败，请重试。" />
    </div>
  );
}`,
      },
      {
        id: 'with-title',
        title: '含有标题',
        description: '使用标题概括状态，在下方补充说明，容器自动切换为 16px 圆角卡片。',
        stage: 'block',
        Demo: AlertWithTitleExample,
        code: `import { Alert } from 'open-design-ui/alert';

export function TitledAlerts() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <Alert variant="info" title="项目更新" description="项目更新可在活动记录中查看。" />
      <Alert variant="success" title="上传成功" description="文件已成功上传。" />
      <Alert variant="warning" title="有未保存的修改" description="当前修改尚未保存。" />
      <Alert variant="error" title="上传失败" description="文件上传失败，请重试。" />
    </div>
  );
}`,
      },
      {
        id: 'closable',
        title: '可关闭',
        description: '关闭单条提示后，可在当前示例中查看关闭状态并恢复。',
        stage: 'block',
        Demo: AlertClosableExample,
        code: `import { useState } from 'react';
import { Alert } from 'open-design-ui/alert';
import { Button } from 'open-design-ui/button';

export function ClosableAlerts() {
  const [closed, setClosed] = useState(false);

  return closed ? (
    <div className="flex items-center gap-3">
      <span className="text-step-13 text-text-2">提示已关闭。</span>
      <Button type="button" size="sm" variant="outline" onClick={() => setClosed(false)}>
        恢复已关闭的提示
      </Button>
    </div>
  ) : (
    <Alert
      variant="warning"
      title="有未保存的修改"
      description="当前修改尚未保存。"
      closable
      closeLabel="关闭提示：有未保存的修改"
      onClose={() => setClosed(true)}
    />
  );
}`,
      },
    ],
    props: [
      ['variant', '"info" | "success" | "warning" | "error" | "neutral"', '"info"', '设置语义背景与前景变量，并决定默认无障碍 live-region 角色。'],
      ['title', 'ReactNode', '—', '可选标题；传入时容器从胶囊圆角切换为 16px 圆角卡片。'],
      ['description', 'ReactNode', '—', '提示的主说明内容。'],
      ['icon', 'ReactNode', '内置几何图标', '自定义前置图标插槽（当 showIcon 为 true 时渲染）。'],
      ['showIcon', 'boolean', 'true', '控制是否渲染前置状态图标。'],
      ['compact', 'boolean', 'false', '单行提示使用紧凑的 12px（--T0）正文字号。'],
      ['closable', 'boolean', 'false', '在右侧渲染可聚焦关闭按钮。'],
      ['onClose', '() => void', '—', '点击关闭按钮时触发的回调。'],
      ['closeLabel', 'string', '"Close alert"', '关闭按钮的无障碍名称，建议按提示主题传入中文描述。'],
      ['action', 'ReactNode', '—', '可选右侧操作控件，推荐配合 alertActionClasses 使用。'],
    ],
    guidance: [
      'warning 与 error 默认使用 role="alert" 传达紧急提示；info、success 与 neutral 默认使用 role="status"，避免过度打断读屏。',
      '同一页面存在多条可关闭提示时，请通过 closeLabel 区分对应的提示主题。',
      '提示文案建议控制在简短一两句内，确保在窄屏下依然清晰易读。',
    ],
  },

  slider: {
    icon: 'equalizer-line',
    label: '滑块',
    tag: '基础组件',
    summary: '在限定区间内通过拖动或键盘调节连续或步进数值，明确区分实时预览与最终提交回调。',
    usage: [
      '适用于不透明度、缩放比例、圆角、音量等有明确上下界的数值微调场景。',
      '拖动期间使用 onPreview 驱动即时视觉预览，松手确认后通过 onCommit 写入持久状态。',
    ],
    Preview: SliderDemo,
    code: sliderCode.trim(),
    migration:
      '迁移现有滑块控件时保留 min、max、step、无障碍 label 与受控值；将高频预览逻辑绑定至 onPreview，持久化操作绑定至 onCommit。',
    examples: [
      {
        id: 'basic',
        title: '基础用法',
        description: '拖动滑块实时触发 onPreview，释放或键盘确认后触发 onCommit；拖动中按 Esc 或右键可取消调整。',
        Demo: SliderBasicExample,
        code: `import { useState } from 'react';
import { Slider } from 'open-design-ui/slider';

export function OpacitySlider() {
  const [preview, setPreview] = useState(40);
  const [committed, setCommitted] = useState(40);

  return (
    <div className="w-full max-w-80">
      <div className="mb-2 flex justify-between text-step-13">
        <span>不透明度</span>
        <output className="font-mono tabular-nums">{preview}%</output>
      </div>
      <Slider
        label="不透明度"
        min={0}
        max={100}
        step={1}
        value={committed}
        onPreview={setPreview}
        onCommit={(next) => {
          setCommitted(next);
          setPreview(next);
        }}
      />
      <p className="mt-2 text-step-12 text-text-2">已提交值：{committed}%</p>
    </div>
  );
}`,
      },
      {
        id: 'step-and-disabled',
        title: '步进与禁用',
        description: '灵活配置 min、max 与 step 实现整数或小数步进，不可编辑时传入 disabled。',
        Demo: SliderStepAndDisabledExample,
        code: `import { useState } from 'react';
import { Slider } from 'open-design-ui/slider';

export function StepAndDisabledSliders() {
  const [stepValue, setStepValue] = useState(50);
  const [scaleValue, setScaleValue] = useState(7.5);

  return (
    <div className="flex w-full max-w-sm flex-col gap-5">
      <Slider
        label="采样步进"
        min={0}
        max={100}
        step={10}
        value={stepValue}
        onCommit={setStepValue}
      />
      <Slider
        label="引导系数"
        min={1}
        max={10}
        step={0.5}
        value={scaleValue}
        onCommit={setScaleValue}
      />
      <Slider
        label="禁用的不透明度滑块"
        min={0}
        max={100}
        value={60}
        disabled
        onCommit={() => {}}
      />
    </div>
  );
}`,
      },
    ],
    props: [
      ['label', 'string', '必填', '为滑块手柄提供无障碍名称（aria-label）。'],
      ['value', 'number', '必填', '由调用方控制的已提交数值。'],
      ['min / max', 'number', '必填', '滑块的最小值与最大值范围。'],
      ['step', 'number', '1', '指针拖动与键盘方向键的步进增量。'],
      ['onPreview', '(next: number) => void', '—', '拖动或步进期间实时回调的临时数值，不代表持久化提交。'],
      ['onCommit', '(next: number) => void', '必填', '编辑边界结束且数值发生变化时触发，用于保存或写入状态。'],
      ['onTrack', '() => void', '—', '每次提交边界触发一次，便于接入交互埋点。'],
      ['disabled', 'boolean', 'false', '禁用指针拖动与键盘调节。'],
      ['data-preview-state', '"hover" | "active" | "focus"', '—', '仅用于视觉审查，强制展示手柄悬停、拖动或聚焦状态。'],
    ],
    guidance: [
      '始终传入明确的 label，并在滑块旁以等宽数字（tabular-nums）展示当前值，避免拖动时文本跳动。',
      '方向键每次按一个 step 调节；拖动过程中按 Esc 或点击右键可立即取消并恢复拖动前的数值。',
      '将即时渲染反馈放在 onPreview，将状态保存或撤销栈记录放在 onCommit。',
    ],
  },
};
