import { useState } from 'react';
import { Flex } from 'open-design-ui/flex';
import { Button } from 'open-design-ui/button';

export function FlexBasicDemo() {
  const [vertical, setVertical] = useState(false);

  return (
    <Flex vertical gap="md" className="w-full">
      <Flex align="center" gap="xs">
        <Button
          type="button"
          size="xs"
          variant={!vertical ? 'primary' : 'secondary'}
          onClick={() => setVertical(false)}
        >
          水平 horizontal
        </Button>
        <Button
          type="button"
          size="xs"
          variant={vertical ? 'primary' : 'secondary'}
          onClick={() => setVertical(true)}
        >
          垂直 vertical
        </Button>
      </Flex>

      <Flex
        vertical={vertical}
        gap="sm"
        className="w-full rounded-lg border border-(--od-border-subtle) bg-(--od-shell) p-3"
      >
        {[1, 2, 3, 4].map((index) => (
          <div
            key={index}
            className={`grid min-h-12 flex-1 place-items-center rounded-md border border-(--od-border-subtle) text-step-13 font-medium text-text-0 ${
              index % 2 === 1 ? 'bg-surface' : 'bg-hover'
            }`}
          >
            区块 {index}
          </div>
        ))}
      </Flex>
    </Flex>
  );
}
