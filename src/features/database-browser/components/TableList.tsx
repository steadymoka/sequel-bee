import { Table2, Search, RefreshCw, Loader2 } from 'lucide-react'
import { Input } from '@/components/ui'
import { useDatabaseBrowserStore } from '@/stores'
import { cn } from '@/lib/utils'

export function TableList() {
  const {
    tables,
    currentTable,
    isLoadingTables,
    tableSearchQuery,
    setTableSearchQuery,
    selectTable,
    loadTables,
  } = useDatabaseBrowserStore()

  const filteredTables = tables.filter((table) =>
    table.name.toLowerCase().includes(tableSearchQuery.toLowerCase())
  )

  const handleRefresh = async () => {
    await loadTables()
  }

  const formatRowCount = (count: number | undefined) => {
    if (count === undefined || count === null) return ''
    if (count >= 1000000) return `${(count / 1000000).toFixed(1)}M`
    if (count >= 1000) return `${(count / 1000).toFixed(1)}K`
    return count.toString()
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <span className="text-xs font-medium uppercase text-muted-foreground">
          Tables ({tables.length})
        </span>
        <button
          onClick={handleRefresh}
          disabled={isLoadingTables}
          className="rounded p-1 hover:bg-accent disabled:opacity-50"
          title="Refresh tables"
        >
          {isLoadingTables ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />
          ) : (
            <RefreshCw className="h-3.5 w-3.5 text-muted-foreground" />
          )}
        </button>
      </div>

      {/* Search */}
      <div className="border-b border-border px-2 py-2">
        <div className="relative">
          <Search className="absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Filter tables..."
            value={tableSearchQuery}
            onChange={(e) => setTableSearchQuery(e.target.value)}
            className="h-7 pl-7 text-xs"
          />
        </div>
      </div>

      {/* Table List */}
      <div className="flex-1 overflow-y-auto">
        {isLoadingTables ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : filteredTables.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-4 py-8 text-center">
            <Table2 className="mb-2 h-8 w-8 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">
              {tableSearchQuery ? 'No tables found' : 'No tables in database'}
            </p>
          </div>
        ) : (
          <div className="p-1">
            {filteredTables.map((table) => (
              <button
                key={table.name}
                onClick={() => selectTable(table.name)}
                className={cn(
                  'flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm',
                  currentTable === table.name
                    ? 'bg-accent text-accent-foreground'
                    : 'hover:bg-accent/50'
                )}
              >
                <Table2 className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="flex-1 truncate">{table.name}</span>
                {table.rowCount !== undefined && (
                  <span className="text-xs text-muted-foreground">
                    {formatRowCount(table.rowCount)}
                  </span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
