import { useState } from 'react';
import { Pagination } from 'open-design-ui/pagination';

export function PaginationDemo() {
  const [page, setPage] = useState(5);
  const [pageSize, setPageSize] = useState(10);

  return (
    <div className="flex flex-col items-start gap-3">
      <Pagination
        total={200}
        page={page}
        pageSize={pageSize}
        siblingCount={2}
        showSizeChanger
        onChange={(nextPage, nextSize) => {
          setPage(nextPage);
          setPageSize(nextSize);
        }}
      />
      <p className="m-0 text-step-12 text-text-muted">
        Page {page} · {pageSize} items per page (200 total)
      </p>
    </div>
  );
}
