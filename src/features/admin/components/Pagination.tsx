import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Dropdown } from './Dropdown'
import * as S from './styles/pagination.styled'

type PaginationProps = {
  page: number
  pageCount: number
  pageSize: number
  pageSizes: readonly number[]
  total: number
  /** Optional plural noun for the range line, e.g. "FAQs". */
  noun?: string
  onPageChange: (page: number) => void
  onPageSizeChange: (size: number) => void
}

/** Ends plus a window around the current page, for long lists. */
function pageItems(page: number, pageCount: number): (number | 'gap')[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1)
  }

  const start = Math.max(2, page - 1)
  const end = Math.min(pageCount - 1, page + 1)
  const items: (number | 'gap')[] = [1]

  if (start > 2) items.push('gap')
  for (let value = start; value <= end; value += 1) items.push(value)
  if (end < pageCount - 1) items.push('gap')
  items.push(pageCount)

  return items
}

export function Pagination({
  page,
  pageCount,
  pageSize,
  pageSizes,
  total,
  noun,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) {
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)
  const items = pageItems(page, Math.max(1, pageCount))

  return (
    <S.Bar aria-label="Pagination">
      <S.Range aria-live="polite">
        Showing {first}–{last} of {total}
        {noun ? ` ${noun}` : ''}
      </S.Range>

      <S.Controls>
        <S.SizeField>
          <label htmlFor="page-size">Rows per page</label>
          <Dropdown
            compact
            id="page-size"
            value={String(pageSize)}
            onChange={(size) => onPageSizeChange(Number(size))}
            options={pageSizes.map((size) => ({
              value: String(size),
              label: String(size),
            }))}
          />
        </S.SizeField>

        <S.Pages>
          <S.PageButton
            type="button"
            aria-label="Previous page"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft size={18} strokeWidth={2} aria-hidden="true" />
          </S.PageButton>

          {items.map((item, index) =>
            item === 'gap' ? (
              <S.Gap key={`gap-${index}`} aria-hidden="true">
                …
              </S.Gap>
            ) : (
              <S.PageNumber
                key={item}
                type="button"
                $active={item === page}
                aria-current={item === page ? 'page' : undefined}
                aria-label={`Page ${item}`}
                onClick={() => onPageChange(item)}
              >
                {item}
              </S.PageNumber>
            ),
          )}

          <S.PageButton
            type="button"
            aria-label="Next page"
            disabled={page >= pageCount}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
          </S.PageButton>
        </S.Pages>
      </S.Controls>
    </S.Bar>
  )
}
