import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Masonry } from 'open-design-ui/masonry';

interface DemoCard {
  id: number;
  title: string;
  tag: string;
  height: number;
  tone: string;
}

const INITIAL_CARDS: DemoCard[] = [
  { id: 1, title: 'Design Inspiration 1', tag: '16:9', height: 98, tone: 'bg-hover' },
  { id: 2, title: 'Design Inspiration 2', tag: '2:3', height: 184, tone: 'bg-surface' },
  { id: 3, title: 'Design Inspiration 3', tag: '3:2', height: 118, tone: 'bg-card' },
  { id: 4, title: 'Design Inspiration 4', tag: '4:5', height: 158, tone: 'bg-hover' },
  { id: 5, title: 'Design Inspiration 5', tag: '21:9', height: 82, tone: 'bg-surface' },
  { id: 6, title: 'Design Inspiration 6', tag: '6:5', height: 136, tone: 'bg-card' },
  { id: 7, title: 'Design Inspiration 7', tag: '16:9', height: 102, tone: 'bg-hover' },
  { id: 8, title: 'Design Inspiration 8', tag: '2:3', height: 176, tone: 'bg-surface' },
];

const COLUMN_STOPS = [2, 3, 4, 5, 6] as const;

export function MasonryDemo() {
  const [stopIndex, setStopIndex] = useState<number>(1);
  const [cards, setCards] = useState<DemoCard[]>(INITIAL_CARDS);

  const columns = COLUMN_STOPS[stopIndex] ?? 3;

  const addCard = () => {
    setCards((prev) => {
      const nextId = prev.length + 1;
      const template = INITIAL_CARDS[(nextId - 1) % INITIAL_CARDS.length];
      return [
        ...prev,
        {
          ...template,
          id: nextId,
          title: `Design Inspiration ${nextId}`,
        },
      ];
    });
  };

  const resetDemo = () => {
    setStopIndex(1);
    setCards(INITIAL_CARDS);
  };

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="masonry-demo-cols" className="text-step-12 font-medium text-text-0">
            Columns
          </label>
          <input
            id="masonry-demo-cols"
            type="range"
            min={0}
            max={COLUMN_STOPS.length - 1}
            step={1}
            value={stopIndex}
            aria-valuetext={`${columns} columns`}
            onChange={(e) => setStopIndex(Number(e.target.value))}
            className="w-28 accent-(--od-action)"
          />
          <output
            htmlFor="masonry-demo-cols"
            className="w-6 font-mono text-step-12 text-text-0 tabular-nums"
          >
            {columns}
          </output>
          <Button type="button" size="sm" variant="secondary" onClick={addCard}>
            Add card
          </Button>
        </div>
        <Button type="button" size="sm" variant="ghost" onClick={resetDemo}>
          Reset
        </Button>
      </div>

      <Masonry columns={columns} gap="sm">
        {cards.map((card) => (
          <Masonry.Item
            key={card.id}
            style={{ minHeight: `${card.height}px` }}
            className={`flex flex-col justify-between rounded-md border border-(--od-border-subtle) p-3 ${card.tone}`}
          >
            <span className="font-mono text-step-11 leading-tight text-text-muted">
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
