import { useState } from 'react';
import { Pagination } from 'open-design-ui/pagination';

export function PaginationBasicDemo() {
  const [page, setPage] = useState(1);
  const total = 200;
  const pageSize = 10;
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="flex max-w-full flex-col items-center gap-3">
      <Pagination
        className="max-w-full justify-center [&_ul]:max-w-full [&_ul]:overflow-x-auto"
        total={total}
        page={page}
        pageSize={pageSize}
        onChange={(nextPage) => setPage(nextPage)}
      />
      <p className="sr-only" role="status">
        当前第 <strong className="font-medium text-text-0">{page}</strong> / {totalPages} 页 · 共 {total}{' '}
        条记录
      </p>
    </div>
  );
}
