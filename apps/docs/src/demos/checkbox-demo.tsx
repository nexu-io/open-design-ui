import { useState } from 'react';
import { Checkbox } from 'open-design-ui/checkbox';

const options = ['设计系统', '图标库', '主题变量'] as const;

export function CheckboxDemo() {
  const [selected, setSelected] = useState<string[]>(['设计系统']);
  const allChecked = selected.length === options.length;
  const indeterminate = selected.length > 0 && !allChecked;

  return (
    <div className="flex flex-col gap-3">
      <Checkbox
        checked={allChecked}
        indeterminate={indeterminate}
        onChange={(e) => setSelected(e.target.checked ? [...options] : [])}
      >
        全选
      </Checkbox>
      <div className="flex flex-wrap items-center gap-4">
        {options.map((item) => (
          <Checkbox
            key={item}
            checked={selected.includes(item)}
            onChange={(e) =>
              setSelected((prev) =>
                e.target.checked ? [...prev, item] : prev.filter((x) => x !== item),
              )
            }
          >
            {item}
          </Checkbox>
        ))}
        <Checkbox disabled defaultChecked>
          已禁用
        </Checkbox>
      </div>
    </div>
  );
}
