import { useState } from 'react';
import { Input } from 'open-design-ui/input';

export function CompactInput() {
  const [sent, setSent] = useState('');
  return (
    <div className="grid w-full justify-items-center gap-2">
      <Input mode="compact" onSend={setSent} />
      <output>{sent}</output>
    </div>
  );
}
