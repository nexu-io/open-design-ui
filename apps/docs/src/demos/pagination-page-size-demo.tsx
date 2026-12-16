import { useState } from 'react';
import { Pagination } from 'open-design-ui/pagination';

export function PaginationPageSizeDemo() {
  const [page, setPage] = useState(5);
  const [pageSize, setPageSize] = useState(10);
  const total = 200;

  return (
    <div className="flex max-w-full flex-col items-center gap-3">
      <Pagination
        className="max-w-full justify-center [&_ul]:max-w-full [&_ul]:overflow-x-auto"
        total={total}
        page={page}
        pageSize={pageSize}
        siblingCount={2}
        showSizeChanger
        pageSizeOptions={[10, 20, 50, 100]}
        formatPageSize={(size) => `${size} 条/页`}
        pageSizeLabel="每页条数"
        onChange={(nextPage, nextSize) => {
          setPage(nextPage);
          setPageSize(nextSize);
        }}
      />
      <p className="sr-only" role="status">
        第 {page} 页 · 每页 {pageSize} 条 · 共 {Math.ceil(total / pageSize)} 页
      </p>
    </div>
  );
}
