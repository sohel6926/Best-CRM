import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Search, X } from 'lucide-react';

interface PaginatedTableProps extends React.TableHTMLAttributes<HTMLTableElement> {
  defaultPageSize?: number;
  filterOptions?: string[];
  filterPlaceholder?: string;
  hideFilterBar?: boolean;
  children: React.ReactNode;
}

function extractNodeText(node: React.ReactNode): string {
  if (node == null || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractNodeText).join(' ');
  if (React.isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode; value?: unknown };
    const childText = extractNodeText(props.children);
    const valText =
      typeof props.value === 'string' || typeof props.value === 'number' ? String(props.value) : '';
    return `${childText} ${valText}`.trim();
  }
  return '';
}

export const PaginatedTable: React.FC<PaginatedTableProps> = ({
  defaultPageSize = 5,
  filterOptions,
  filterPlaceholder = 'Filter rows...',
  hideFilterBar = false,
  children,
  ...tableProps
}) => {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const childArray = React.Children.toArray(children);
  let allRows: React.ReactNode[] = [];
  let colCount = 6;

  for (const child of childArray) {
    if (React.isValidElement(child) && child.type === 'thead') {
      const theadProps = child.props as { children?: React.ReactNode };
      const headRows = React.Children.toArray(theadProps.children);
      if (headRows.length > 0 && React.isValidElement(headRows[0])) {
        const trProps = headRows[0].props as { children?: React.ReactNode };
        const count = React.Children.count(trProps.children);
        if (count > 0) colCount = count;
      }
    }
    if (React.isValidElement(child) && child.type === 'tbody') {
      const tbodyProps = child.props as { children?: React.ReactNode };
      allRows = React.Children.toArray(tbodyProps.children);
    }
  }

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredRows =
    !normalizedSearch && activeCategory === 'All'
      ? allRows
      : allRows.filter((row) => {
          const text = extractNodeText(row).toLowerCase();
          const matchesSearch = !normalizedSearch || text.includes(normalizedSearch);
          const matchesCategory =
            activeCategory === 'All' || text.includes(activeCategory.toLowerCase());
          return matchesSearch && matchesCategory;
        });

  const totalRows = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const endIdx = Math.min(startIdx + pageSize, totalRows);

  const slicedChildren = childArray.map((child) => {
    if (React.isValidElement(child) && child.type === 'tbody') {
      const pageRows = filteredRows.slice(startIdx, startIdx + pageSize);
      return React.cloneElement(child as React.ReactElement<any>, {
        children:
          pageRows.length > 0 ? (
            pageRows
          ) : (
            <tr>
              <td colSpan={colCount} className="py-8 text-center text-xs text-gray-500">
                No matching records found.
              </td>
            </tr>
          ),
      });
    }
    return child;
  });

  return (
    <>
      {!hideFilterBar && (
        <div className="sticky left-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 border-b border-[#EDE9FE] bg-[#FAF8FF]/70">
          {filterOptions && filterOptions.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {['All', ...filterOptions].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    setActiveCategory(opt);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                    activeCategory === opt
                      ? 'bg-[#5B21B6] text-white shadow-2xs'
                      : 'bg-white border border-[#EDE9FE] text-[#5B21B6] hover:bg-purple-50'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          ) : (
            <div className="text-[11px] font-bold text-[#5B21B6]">
              Records ({totalRows})
            </div>
          )}

          <div className="relative w-full sm:w-60 shrink-0">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              placeholder={filterPlaceholder}
              className="w-full pl-8 pr-7 py-1.5 rounded-lg border border-[#EDE9FE] bg-white text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#5B21B6]"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setPage(1);
                }}
                className="absolute right-2 top-2 text-gray-400 hover:text-gray-600 cursor-pointer"
                aria-label="Clear filter"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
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
