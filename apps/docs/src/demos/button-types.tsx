import { useState } from 'react';
import { Button } from 'open-design-ui/button';

export function ButtonTypes() {
  const [selected, setSelected] = useState(0);

  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      {[0, 1].map((index) => (
        <Button
          key={index}
          type="button"
          variant={selected === index ? 'primary' : 'secondary'}
          className={selected === index ? undefined : 'px-(--Spacing-7)!'}
          aria-pressed={selected === index}
          onClick={() => setSelected(index)}
        >
          {selected === index ? '选中' : '未选中'}
        </Button>
      ))}
      <Button type="button" className="px-(--Spacing-7)!" variant="outline">
        描边按钮
      </Button>
      <Button type="button" className="px-(--Spacing-7)!" variant="ghost">
        文字按钮
      </Button>
    </div>
  );
}
