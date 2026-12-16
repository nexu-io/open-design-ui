import { useState } from 'react';
import { DatePicker } from 'open-design-ui/date-picker';

export function DatePickerDemo() {
  const [single, setSingle] = useState<string | null>(null);
  const [range, setRange] = useState<[string | null, string | null]>([null, null]);

  return (
    <div className="flex flex-wrap items-start gap-4">
      <DatePicker
        value={single}
        onValueChange={(start) => setSingle(start)}
        showStatus
      />
      <DatePicker
        range
        value={range}
        onValueChange={(start, end) => setRange([start, end])}
        showStatus
      />
    </div>
  );
}
