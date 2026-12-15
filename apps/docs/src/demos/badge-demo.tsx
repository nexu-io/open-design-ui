import { useState } from 'react';
import { Badge } from 'open-design-ui/badge';
import { Button } from 'open-design-ui/button';
import { RiBellLine, RiMailLine } from 'open-design-ui/icons';

export function BadgeDemo() {
  const [count, setCount] = useState(8);

  return (
    <div className="flex flex-wrap items-center gap-5">
      <Badge count={count} variant="neutral" label={`${count} unread messages`}>
        <Button type="button" variant="secondary" icon={<RiMailLine />} onClick={() => setCount((n) => n + 1)}>
          Messages
        </Button>
      </Badge>
      <Badge dot count={count} variant="danger" label="New notifications">
        <Button type="button" variant="secondary" icon={<RiBellLine />} onClick={() => setCount(0)}>
          Clear
        </Button>
      </Badge>
    </div>
  );
}
