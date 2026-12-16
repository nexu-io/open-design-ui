import { useState } from 'react';
import { Masonry } from 'open-design-ui/masonry';
import { Button } from 'open-design-ui/button';
import { Slider } from 'open-design-ui/slider';

const photos = [
  ['0576-f5d7dcf656e8-thumb.webp', 1456, 816],
  ['0581-df64a14e597c-thumb.webp', 896, 1344],
  ['0586-4d31c24798ef-thumb.webp', 1344, 896],
  ['0185-4848c9dd58b2-thumb.webp', 992, 1200],
  ['0487-4c88de36aa14-thumb.webp', 1680, 720],
  ['0418-5bb6c1a21a87-thumb.webp', 1200, 1008],
  ['0578-cbbd1cd91ef2-thumb.webp', 1456, 816],
  ['0484-b161b1c71b71-thumb.webp', 896, 1344],
] as const;

export function MasonryPhotosDemo({ assetBase = '' }: { assetBase?: string } = {}) {
  const [columns, setColumns] = useState(3);
  const [count, setCount] = useState<number>(photos.length);

  return (
    <div className="grid w-full gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <span>列数</span>
        <Slider
          label="列数"
          min={2}
          max={8}
          step={1}
          value={columns}
          onPreview={setColumns}
          onCommit={setColumns}
          className="w-32"
        />
        <output>{columns}</output>
        <Button type="button" size="sm" variant="outline" onClick={() => setCount((n) => n + 1)}>
          添加卡片
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="ml-auto"
          onClick={() => {
            setColumns(3);
            setCount(photos.length);
          }}
        >
          重置
        </Button>
      </div>
      <Masonry columns={columns} gap="sm">
        {Array.from({ length: count }, (_, index) => {
          const [file, width, height] = photos[index % photos.length];
          return (
            <Masonry.Item
              key={index}
              estimatedHeight={(240 * height) / width}
              className="relative overflow-hidden rounded-(--r2) bg-(--od-shell)"
            >
              <img
                src={assetBase + '/assets/component-library/example-images/' + file}
                width={width}
                height={height}
                alt=""
                decoding="async"
                className="block h-auto min-h-[50px] w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-(--N0)/55 to-transparent p-2 pt-4 text-step-13 font-medium text-(--N10)">
                <span
                  aria-hidden
                  className="absolute inset-0 backdrop-blur-sm [mask-image:linear-gradient(transparent,black_75%)]"
                />
                <span className="relative">设计灵感 {index + 1}</span>
              </div>
            </Masonry.Item>
          );
        })}
      </Masonry>
    </div>
  );
}
