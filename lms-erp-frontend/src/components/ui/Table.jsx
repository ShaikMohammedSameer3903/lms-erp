import { useMemo } from 'react'

export function Table({
  columns = [],
  data = [],
  keyField = 'id',
  onRowClick,
  emptyMessage = 'No data available',
  loading = false,
  className = ''
}) {
  const headers = useMemo(() => {
    return columns.filter(col => !col.hidden).map(col => ({
      key: col.key,
      header: col.header,
      width: col.width,
      render: col.render,
      className: col.className || ''
    }))
  }, [columns])

  if (loading) {
    return (
      <div className={`card ${className}`}>
        <div className="tableState">Loading...</div>
      </div>
    )
  }

  if (!data || data.length === 0) {
    return (
      <div className={`card ${className}`}>
        <div className="tableState">{emptyMessage}</div>
      </div>
    )
  }

  return (
    <div className={`card ${className}`}>
      <div className="tableWrap">
        <table className="table">
          <thead>
            <tr>
              {headers.map(({ key, header, width, className }) => (
                <th 
                  key={key}
                  className={className}
                  style={{ width }}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((item, rowIndex) => (
              <tr 
                key={item[keyField] || rowIndex}
                onClick={() => onRowClick?.(item, rowIndex)}
                className={onRowClick ? 'tableRowClickable' : ''}
              >
                {headers.map(({ key, render, className }) => (
                  <td 
                    key={key}
                    className={className}
                  >
                    {render ? render(item, rowIndex) : item[key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function TablePagination({ currentPage, totalPages, onPageChange }) {
  const pages = useMemo(() => {
    const result = []
    const maxVisible = 5
    let start = Math.max(1, currentPage - Math.floor(maxVisible / 2))
    let end = Math.min(totalPages, start + maxVisible - 1)
    
    if (end - start + 1 < maxVisible) {
      start = Math.max(1, end - maxVisible + 1)
    }

    for (let i = start; i <= end; i++) {
      result.push(i)
    }
    
    return result
  }, [currentPage, totalPages])

  if (totalPages <= 1) return null

  return (
    <div className="tablePagination">
      <div className="tablePaginationLeft">Page {currentPage} of {totalPages}</div>
      <div className="tablePaginationRight">
        <button className="btn btnPrimary" onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} type="button">
          Prev
        </button>
        {pages.map((p) => (
          <button
            key={p}
            className={p === currentPage ? 'btn btnPrimary' : 'btn'}
            onClick={() => onPageChange(p)}
            type="button"
          >
            {p}
          </button>
        ))}
        <button className="btn btnPrimary" onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} type="button">
          Next
        </button>
      </div>
    </div>
  )
}
