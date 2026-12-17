import { useState, useEffect } from 'react';
import {
  type ThemeMode,
  type ResolvedTheme,
  resolveThemeMode,
  DarkMode,
} from 'open-design-ui/dark-mode';
import { Flex } from 'open-design-ui/flex';
import { Text } from 'open-design-ui/typography';
import { Button } from 'open-design-ui/button';

const DARK_MODE_LABELS: Record<ThemeMode, string> = {
  system: '跟随系统',
  light: '浅色',
  dark: '深色',
};

export function DarkModeSwitchDemo() {
  const [mode, setMode] = useState<ThemeMode>('system');
  const [resolved, setResolved] = useState<ResolvedTheme>(() => resolveThemeMode('system', false));

  useEffect(() => {
    setResolved(resolveThemeMode(mode));
  }, [mode]);

  return (
    <Flex vertical gap="md" className="w-full">
      <Flex justify="between" align="center" wrap gap="sm">
        <DarkMode
          value={mode}
          labels={DARK_MODE_LABELS}
          onValueChange={(nextMode, nextResolved) => {
            setMode(nextMode);
            setResolved(nextResolved);
          }}
          aria-label="切换局部预览外观"
        />
        <Text size="xs" tone="secondary" className="font-mono">
          模式：{DARK_MODE_LABELS[mode]} · 生效：{resolved === 'dark' ? '深色 dark' : '浅色 light'}
        </Text>
      </Flex>

      <div
        data-theme={resolved}
        className="w-full rounded-xl border border-border bg-bg-0 p-5 text-text-0 transition-colors duration-hover ease-standard"
      >
        <Flex
          justify="between"
          align="center"
          wrap
          gap="md"
          className="rounded-lg border border-border bg-card p-4"
        >
          <Flex vertical gap="xs">
            <Text strong>项目视觉概览</Text>
            <Text size="xs" tone="secondary">
              局部设置 data-theme 即可让容器内所有语义 Token 同步切换明暗外观。
            </Text>
          </Flex>
          <Flex gap="xs">
            <Button type="button" size="xs" variant="secondary">
              预览
            </Button>
            <Button type="button" size="xs" variant="primary">
              发布
            </Button>
          </Flex>
        </Flex>

        <dl className="m-0 mt-4 grid grid-cols-1 gap-3 text-step-11 sm:grid-cols-3">
          <div className="flex flex-col gap-1 rounded-md border border-(--od-border-subtle) bg-surface p-2.5">
            <dt className="flex items-center gap-2 text-text-1">
              <span
                className="size-4 shrink-0 rounded-sm border border-border bg-bg-0"
                aria-hidden="true"
              />
              页面底色
            </dt>
            <dd className="m-0 font-mono text-text-muted">--od-bg</dd>
          </div>
          <div className="flex flex-col gap-1 rounded-md border border-(--od-border-subtle) bg-surface p-2.5">
            <dt className="flex items-center gap-2 text-text-1">
              <span
                className="size-4 shrink-0 rounded-sm border border-border bg-card"
                aria-hidden="true"
              />
              卡片底色
            </dt>
            <dd className="m-0 font-mono text-text-muted">--od-card</dd>
          </div>
          <div className="flex flex-col gap-1 rounded-md border border-(--od-border-subtle) bg-surface p-2.5">
            <dt className="flex items-center gap-2 text-text-1">
              <span
                className="size-4 shrink-0 rounded-sm border border-border bg-(--od-strong)"
                aria-hidden="true"
              />
              主文字色
            </dt>
            <dd className="m-0 font-mono text-text-muted">--od-strong</dd>
          </div>
        </dl>

        <p role="status" className="m-0 mt-3 text-step-12 text-text-muted">
          当前生效外观：<strong className="font-medium text-text-0">{resolved}</strong>
          {mode === 'system' ? '（跟随系统偏好）' : ''}
        </p>
      </div>
    </Flex>
  );
}
