import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginatedTableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  defaultPageSize?: number;
  children: React.ReactNode;
}

export const PaginatedTable: React.FC<PaginatedTableProps> = ({
  defaultPageSize = 5,
  children,
  ...tableProps
}) => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const childArray = React.Children.toArray(children);
  let totalRows = 0;

  // Count rows in the first tbody
  for (const child of childArray) {
    if (React.isValidElement(child) && child.type === 'tbody') {
      const tbodyProps = child.props as { children?: React.ReactNode };
      totalRows = React.Children.count(tbodyProps.children);
      break;
    }
  }

  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, totalRows);

  const slicedChildren = childArray.map((child) => {
    if (React.isValidElement(child) && child.type === 'tbody') {
      const tbodyProps = child.props as { children?: React.ReactNode };
      const rows = React.Children.toArray(tbodyProps.children);
      return React.cloneElement(child as React.ReactElement<any>, {
        children: rows.slice(startIdx, startIdx + pageSize),
      });
    }
    return child;
  });

  return (
    <>
      <table {...tableProps}>{slicedChildren}</table>
      <div className="sticky left-0 flex flex-col sm:flex-row items-center justify-between gap-2.5 px-4 py-3 border-t border-[#EDE9FE] bg-[#FAF8FF]/80 text-[11px] text-[#64748B]">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <span>
            Showing{' '}
            <strong className="text-[#1E1B4B]">
              {totalRows === 0 ? 0 : startIdx + 1}–{endIdx}
            </strong>{' '}
            of <strong className="text-[#1E1B4B]">{totalRows}</strong>
          </span>
          <select
            aria-label="Rows per page"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="rounded-lg border border-[#EDE9FE] bg-white px-2 py-1 text-[11px] font-bold text-[#5B21B6]"
          >
            <option value={5}>5 / page</option>
            <option value={10}>10 / page</option>
            <option value={25}>25 / page</option>
            <option value={50}>50 / page</option>
          </select>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage(safePage - 1)}
            className="inline-flex items-center gap-0.5 rounded-lg border border-[#EDE9FE] bg-white px-2.5 py-1 font-bold text-[#5B21B6] disabled:opacity-40 hover:bg-[#EDE9FE]/50 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .slice(Math.max(0, safePage - 3), Math.min(totalPages, safePage + 2))
            .map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`min-w-[26px] rounded-lg px-2 py-1 font-bold cursor-pointer ${
                  p === safePage
                    ? 'bg-[#7C3AED] text-white'
                    : 'border border-[#EDE9FE] bg-white text-gray-600 hover:bg-[#EDE9FE]/50'
                }`}
              >
                {p}
              </button>
            ))}

          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage(safePage + 1)}
            className="inline-flex items-center gap-0.5 rounded-lg border border-[#EDE9FE] bg-white px-2.5 py-1 font-bold text-[#5B21B6] disabled:opacity-40 hover:bg-[#EDE9FE]/50 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </>
  );
};
