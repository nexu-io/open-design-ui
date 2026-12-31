import { useRef, useState } from 'react';
import { Button } from 'open-design-ui/button';
import { CardStack, type CardStackItem } from 'open-design-ui/card';
import {
  RiCheckLine,
  RiDownload2Line,
  RiPaletteLine,
  RiRefreshLine,
  RiSparkling2Line,
} from 'open-design-ui/icons';

const BANNER_POOL: ReadonlyArray<Omit<CardStackItem, 'id' | 'meta'>> = [
  {
    title: '设计令牌已同步',
    description: '124 个共享变量与亮暗色映射已更新完成',
    icon: <RiPaletteLine />,
  },
  {
    title: '海报渲染已导出',
    description: '已生成 2x WebP 预览图并写入本地资源目录',
    icon: <RiDownload2Line />,
  },
  {
    title: '无障碍对比度通过',
    description: '所有核心前景与背景色组均达到 WCAG AA',
    icon: <RiCheckLine />,
  },
  {
    title: '智能排版建议就绪',
    description: '已根据当前画布比例优化标题与留白节奏',
    icon: <RiSparkling2Line />,
  },
  {
    title: '组件目录已刷新',
    description: '预渲染静态路由和 Agent 上下文已同步',
    icon: <RiRefreshLine />,
  },
];

function createInitialBanners(): CardStackItem[] {
  return [
    { ...BANNER_POOL[2], id: 'init-3', meta: '刚刚' },
    { ...BANNER_POOL[1], id: 'init-2', meta: '1 分钟前' },
    { ...BANNER_POOL[0], id: 'init-1', meta: '3 分钟前' },
  ];
}

export function CardBannerStackingDemo() {
  const counterRef = useRef(3);
  const [items, setItems] = useState<CardStackItem[]>(createInitialBanners);

  const pushBanner = () => {
    const index = counterRef.current;
    counterRef.current += 1;
    const template = BANNER_POOL[index % BANNER_POOL.length];
    const next: CardStackItem = {
      ...template,
      id: `banner-${index}`,
      meta: '刚刚',
    };
    setItems((prev) => [next, ...prev.slice(0, 2)]);
  };

  return (
    <div className="flex w-full flex-col items-center gap-6">
      <CardStack items={items} aria-label="堆叠卡片通知队列" />

      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button type="button" variant="primary" size="sm" onClick={pushBanner}>
          推送新卡片
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            counterRef.current = 3;
            setItems(createInitialBanners());
          }}
        >
          重置堆叠
        </Button>
      </div>
    </div>
  );
}
