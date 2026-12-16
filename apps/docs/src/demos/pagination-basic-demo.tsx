import { useState } from 'react';
import { Pagination } from 'open-design-ui/pagination';

export function PaginationBasicDemo() {
  const [page, setPage] = useState(5);
  const total = 200;
  const pageSize = 10;
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="flex flex-col items-center gap-3">
      <Pagination
        total={total}
        page={page}
        pageSize={pageSize}
        onChange={(nextPage) => setPage(nextPage)}
      />
      <p className="m-0 text-step-12 tabular-nums text-text-muted" role="status">
        当前第 <strong className="font-medium text-text-0">{page}</strong> / {totalPages} 页 · 共 {total}{' '}
        条记录
      </p>
    </div>
  );
}
