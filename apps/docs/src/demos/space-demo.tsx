import { useState } from 'react';
import { Button } from 'open-design-ui/button';
import { Space, type SpaceDirection, type SpaceSize } from 'open-design-ui/space';

const SIZES: SpaceSize[] = ['xs', 'sm', 'md', 'lg', 'xl'];

export function SpaceDemo() {
  const [direction, setDirection] = useState<SpaceDirection>('horizontal');
  const [size, setSize] = useState<SpaceSize>('md');

  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant={direction === 'horizontal' ? 'primary' : 'secondary'}
          onClick={() => setDirection('horizontal')}
        >
          Horizontal
        </Button>
        <Button
          type="button"
          size="sm"
          variant={direction === 'vertical' ? 'primary' : 'secondary'}
          onClick={() => setDirection('vertical')}
        >
          Vertical
        </Button>
        {SIZES.map((step) => (
          <Button
            key={step}
            type="button"
            size="sm"
            variant={size === step ? 'primary' : 'ghost'}
            onClick={() => setSize(step)}
          >
            {step.toUpperCase()}
          </Button>
        ))}
      </div>
      <Space direction={direction} size={size} wrap>
        <Button type="button" variant="primary">Confirm</Button>
        <Button type="button">Cancel</Button>
        <Button type="button" variant="ghost">More</Button>
      </Space>
    </div>
  );
}
