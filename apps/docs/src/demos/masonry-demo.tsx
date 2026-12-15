import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Masonry } from 'open-design-ui/masonry';

interface DemoCard {
  id: number;
  title: string;
  tag: string;
  height: number;
}

const INITIAL_CARDS: DemoCard[] = [
  { id: 1, title: 'Editorial grid', tag: 'Layout', height: 112 },
  { id: 2, title: 'Portrait study', tag: 'Visual', height: 168 },
  { id: 3, title: 'Token scale', tag: 'System', height: 96 },
  { id: 4, title: 'Surface depth', tag: 'Theme', height: 144 },
  { id: 5, title: 'Motion curve', tag: 'Timing', height: 104 },
  { id: 6, title: 'Icon geometry', tag: 'Icons', height: 152 },
];

const EXTRA_HEIGHTS = [120, 160, 96, 140];
const COLUMN_CHOICES = [2, 3, 4] as const;

export function MasonryDemo() {
  const [columns, setColumns] = useState<number>(3);
  const [cards, setCards] = useState<DemoCard[]>(INITIAL_CARDS);

  const addCard = () => {
    setCards((prev) => {
      const nextId = prev.length + 1;
      const height = EXTRA_HEIGHTS[prev.length % EXTRA_HEIGHTS.length];
      return [...prev, { id: nextId, title: `Inspiration ${nextId}`, tag: 'Card', height }];
    });
  };

  const resetDemo = () => {
    setColumns(3);
    setCards(INITIAL_CARDS);
  };

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {COLUMN_CHOICES.map((count) => (
            <Button
              key={count}
              type="button"
              size="sm"
              variant={columns === count ? 'primary' : 'secondary'}
              onClick={() => setColumns(count)}
            >
              {count} cols
            </Button>
          ))}
          <Button type="button" size="sm" variant="secondary" onClick={addCard}>
            Add card
          </Button>
        </div>
        <Button type="button" size="sm" variant="ghost" onClick={resetDemo}>
          Reset
        </Button>
      </div>

      <Masonry columns={columns} minColumnWidth={130} gap="md">
        {cards.map((card) => (
          <Masonry.Item
            key={card.id}
            estimatedHeight={card.height}
            style={{ minHeight: `${card.height}px` }}
            className="flex flex-col justify-between rounded-md border border-border bg-card p-3"
          >
            <span className="text-step-11 leading-tight font-medium text-text-muted">
              {card.tag}
            </span>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-step-13 leading-snug font-medium text-text-0">
                {card.title}
              </span>
              <span className="font-mono text-step-11 leading-none text-text-muted tabular-nums">
                {card.height}px
              </span>
            </div>
          </Masonry.Item>
        ))}
      </Masonry>
    </div>
  );
}
