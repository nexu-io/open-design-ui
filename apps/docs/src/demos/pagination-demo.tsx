import { useState } from 'react';
import { Pagination } from 'open-design-ui/pagination';

export function PaginationDemo() {
  const [page, setPage] = useState(5);
  const [pageSize, setPageSize] = useState(10);

  return (
    <div className="flex flex-col items-start gap-2">
      <Pagination
        total={200}
        page={page}
        pageSize={pageSize}
        showSizeChanger
        onChange={(nextPage, nextSize) => {
          setPage(nextPage);
          setPageSize(nextSize);
        }}
      />
      <p className="text-step-12 text-text-muted">
        Page {page} · {pageSize} items per page
      </p>
    </div>
  );
}
