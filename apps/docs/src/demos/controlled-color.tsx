import { useState } from 'react';
import { ColorPicker } from 'open-design-ui/color-picker';

export function ControlledColor() {
  const [color, setColor] = useState('#00FF08');
  return (
    <div className="inline-flex items-center gap-3">
      <ColorPicker value={color} onValueChange={setColor} />
      <output>{color}</output>
    </div>
  );
}
