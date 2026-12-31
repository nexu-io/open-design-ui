import { useState } from 'react';
import { TimePicker } from 'open-design-ui/time-picker';

export function BasicTimePicker() {
  const [value, setValue] = useState<string | null>('16:05:17');

  return (
    <div className="flex min-h-[20rem] w-full items-start justify-center pt-4">
      <TimePicker value={value} onValueChange={setValue} defaultOpen />
    </div>
  );
}
