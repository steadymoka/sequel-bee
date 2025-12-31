import {
  Loader2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
  Filter as FilterIcon,
} from 'lucide-react'
import { useDatabaseBrowserStore, type Filter } from '@/stores'
import {
  Button,
  Input,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui'
import { cn } from '@/lib/utils'
import { useState } from 'react'

export function ContentsTab() {
  const {
    tableData,
    isLoadingData,
    currentTable,
    page,
    pageSize,
    sortColumn,
    sortDirection,
    filters,
    setPage,
    setPageSize,
    setSort,
    addFilter,
    removeFilter,
    clearFilters,
  } = useDatabaseBrowserStore()

  const [showFilterBar, setShowFilterBar] = useState(false)

  if (!currentTable) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        Select a table to view its contents
      </div>
    )
  }

  if (isLoadingData && !tableData) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!tableData || tableData.rows.length === 0) {
    return (
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-border px-4 py-2">
          <div className="text-sm text-muted-foreground">No data</div>
        </div>
        <div className="flex flex-1 items-center justify-center text-muted-foreground">
          {tableData ? 'Table is empty' : 'Failed to load data'}
        </div>
      </div>
    )
  }

  const totalPages = Math.ceil(tableData.totalCount / pageSize)
  const startRow = (page - 1) * pageSize + 1
  const endRow = Math.min(page * pageSize, tableData.totalCount)

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSort(column, sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSort(column, 'asc')
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Showing {startRow.toLocaleString()}-{endRow.toLocaleString()} of{' '}
            {tableData.totalCount.toLocaleString()} rows
          </span>
          {isLoadingData && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowFilterBar(!showFilterBar)}
            className={cn(showFilterBar && 'bg-accent')}
          >
            <FilterIcon className="mr-1 h-4 w-4" />
            Filter
            {filters.length > 0 && (
              <span className="ml-1 rounded-full bg-primary px-1.5 text-xs text-primary-foreground">
                {filters.length}
              </span>
            )}
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      {showFilterBar && (
        <FilterBar
          columns={tableData.columns.map((c) => c.name)}
          filters={filters}
          onAddFilter={addFilter}
          onRemoveFilter={removeFilter}
          onClearFilters={clearFilters}
        />
      )}

      {/* Data Grid */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-muted/50">
            <tr>
              {tableData.columns.map((column) => (
                <th
                  key={column.name}
                  className="cursor-pointer px-4 py-2 text-left font-medium text-muted-foreground hover:bg-muted/70"
                  onClick={() => handleSort(column.name)}
                >
                  <div className="flex items-center gap-1">
                    {column.name}
                    {sortColumn === column.name ? (
                      sortDirection === 'asc' ? (
                        <ArrowUp className="h-3.5 w-3.5" />
                      ) : (
                        <ArrowDown className="h-3.5 w-3.5" />
                      )
                    ) : (
                      <ArrowUpDown className="h-3.5 w-3.5 opacity-30" />
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableData.rows.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className={cn(
                  'border-b border-border hover:bg-muted/30',
                  rowIndex % 2 === 0 ? 'bg-background' : 'bg-muted/10'
                )}
              >
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className="max-w-xs truncate px-4 py-2">
                    {cell === null ? (
                      <span className="italic text-muted-foreground/60">NULL</span>
                    ) : typeof cell === 'object' ? (
                      <span className="font-mono text-xs">{JSON.stringify(cell)}</span>
                    ) : (
                      String(cell)
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between border-t border-border px-4 py-2">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Rows per page:</span>
          <Select value={String(pageSize)} onValueChange={(v) => setPageSize(Number(v))}>
            <SelectTrigger className="h-8 w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="25">25</SelectItem>
              <SelectItem value="50">50</SelectItem>
              <SelectItem value="100">100</SelectItem>
              <SelectItem value="250">250</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page - 1)}
              disabled={page <= 1}
              className="h-8 w-8 p-0"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(page + 1)}
              disabled={page >= totalPages}
              className="h-8 w-8 p-0"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

interface FilterBarProps {
  columns: string[]
  filters: Filter[]
  onAddFilter: (filter: Filter) => void
  onRemoveFilter: (index: number) => void
  onClearFilters: () => void
}

function FilterBar({
  columns,
  filters,
  onAddFilter,
  onRemoveFilter,
  onClearFilters,
}: FilterBarProps) {
  const [column, setColumn] = useState(columns[0] || '')
  const [operator, setOperator] = useState<Filter['operator']>('eq')
  const [value, setValue] = useState('')

  const operators = [
    { value: 'eq', label: '= equals' },
    { value: 'neq', label: '!= not equals' },
    { value: 'gt', label: '> greater than' },
    { value: 'lt', label: '< less than' },
    { value: 'gte', label: '>= greater or equal' },
    { value: 'lte', label: '<= less or equal' },
    { value: 'like', label: 'LIKE contains' },
    { value: 'is_null', label: 'IS NULL' },
    { value: 'is_not_null', label: 'IS NOT NULL' },
  ] as const

  const handleAddFilter = () => {
    if (!column) return
    if (!['is_null', 'is_not_null'].includes(operator) && !value) return

    onAddFilter({ column, operator, value })
    setValue('')
  }

  return (
    <div className="space-y-3 border-b border-border px-4 py-3">
      {/* Active Filters */}
      {filters.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {filters.map((filter, index) => (
            <div
              key={index}
              className="flex items-center gap-1 rounded-full bg-muted px-3 py-1 text-sm"
            >
              <span className="font-medium">{filter.column}</span>
              <span className="text-muted-foreground">
                {filter.operator === 'is_null'
                  ? 'IS NULL'
                  : filter.operator === 'is_not_null'
                    ? 'IS NOT NULL'
                    : `${filter.operator} "${filter.value}"`}
              </span>
              <button
                onClick={() => onRemoveFilter(index)}
                className="ml-1 rounded-full p-0.5 hover:bg-background"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
          <button
            onClick={onClearFilters}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Add Filter Form */}
      <div className="flex items-center gap-2">
        <Select value={column} onValueChange={setColumn}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Column" />
          </SelectTrigger>
          <SelectContent>
            {columns.map((col) => (
              <SelectItem key={col} value={col}>
                {col}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={operator} onValueChange={(v) => setOperator(v as Filter['operator'])}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {operators.map((op) => (
              <SelectItem key={op.value} value={op.value}>
                {op.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {!['is_null', 'is_not_null'].includes(operator) && (
          <Input
            placeholder="Value"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-40"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAddFilter()
            }}
          />
        )}

        <Button onClick={handleAddFilter} size="sm">
          Add Filter
        </Button>
      </div>
    </div>
  )
}
