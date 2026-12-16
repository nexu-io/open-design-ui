import { useState } from 'react';
import { Pagination } from 'open-design-ui/pagination';

export function PaginationPageSizeDemo() {
  const [page, setPage] = useState(2);
  const [pageSize, setPageSize] = useState(10);
  const total = 200;

  return (
    <div className="flex flex-col items-center gap-3">
      <Pagination
        total={total}
        page={page}
        pageSize={pageSize}
        showSizeChanger
        pageSizeOptions={[10, 20, 50, 100]}
        formatPageSize={(size) => `${size} 条/页`}
        pageSizeLabel="每页条数"
        onChange={(nextPage, nextSize) => {
          setPage(nextPage);
          setPageSize(nextSize);
        }}
      />
      <p className="m-0 text-step-12 tabular-nums text-text-muted" role="status">
        第 {page} 页 · 每页 {pageSize} 条 · 共 {Math.ceil(total / pageSize)} 页
      </p>
    </div>
  );
}
