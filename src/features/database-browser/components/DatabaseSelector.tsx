import { Database, RefreshCw, Loader2 } from 'lucide-react'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui'
import { useDatabaseBrowserStore } from '@/stores'

export function DatabaseSelector() {
  const { databases, currentDatabase, isLoadingDatabases, selectDatabase, loadDatabases } =
    useDatabaseBrowserStore()

  const handleRefresh = async (e: React.MouseEvent) => {
    e.stopPropagation()
    await loadDatabases()
  }

  return (
    <div className="flex items-center gap-2">
      <Database className="h-4 w-4 text-muted-foreground" />
      <Select value={currentDatabase || ''} onValueChange={selectDatabase}>
        <SelectTrigger className="w-48">
          <SelectValue placeholder="Select database" />
        </SelectTrigger>
        <SelectContent>
          {databases.map((db) => (
            <SelectItem key={db.name} value={db.name}>
              {db.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <button
        onClick={handleRefresh}
        disabled={isLoadingDatabases}
        className="rounded p-1.5 hover:bg-accent disabled:opacity-50"
        title="Refresh databases"
      >
        {isLoadingDatabases ? (
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        ) : (
          <RefreshCw className="h-4 w-4 text-muted-foreground" />
        )}
      </button>
    </div>
  )
}
