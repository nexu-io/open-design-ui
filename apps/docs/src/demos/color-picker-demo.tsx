import { useState } from 'react';
import { ColorPicker } from 'open-design-ui/color-picker';

export function ColorPickerDemo() {
  const [color, setColor] = useState('#00FF08');

  return (
    <div className="flex items-center gap-3">
      <ColorPicker value={color} onValueChange={setColor} label="主题色" />
      <code className="text-step-13 text-text-1">{color}</code>
    </div>
  );
}
