import { useState } from 'react';
import { Checkbox } from 'open-design-ui/checkbox';

const ITEMS = ['阴影', '描边', '圆角'] as const;

export function CheckboxIndeterminate() {
  const [selected, setSelected] = useState<string[]>(['阴影']);
  const allChecked = selected.length === ITEMS.length;
  const isIndeterminate = selected.length > 0 && !allChecked;

  const toggleAll = () => {
    setSelected(allChecked ? [] : [...ITEMS]);
  };

  const toggleItem = (item: string) => {
    setSelected((prev) =>
      prev.includes(item) ? prev.filter((entry) => entry !== item) : [...prev, item],
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <Checkbox
        checked={allChecked}
        indeterminate={isIndeterminate}
        onChange={toggleAll}
      >
        全选属性
      </Checkbox>
      <div role="group" aria-label="样式属性" className="flex flex-wrap gap-4 pl-6">
        {ITEMS.map((item) => (
          <Checkbox
            key={item}
            checked={selected.includes(item)}
            onChange={() => toggleItem(item)}
          >
            {item}
          </Checkbox>
        ))}
      </div>
    </div>
  );
}
