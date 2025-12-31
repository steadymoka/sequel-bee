import { Loader2, Key, Hash, Link2 } from 'lucide-react'
import { useDatabaseBrowserStore } from '@/stores'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui'
import { cn } from '@/lib/utils'

export function StructureTab() {
  const { tableStructure, isLoadingStructure, currentTable } = useDatabaseBrowserStore()

  if (!currentTable) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        Select a table to view its structure
      </div>
    )
  }

  if (isLoadingStructure) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!tableStructure) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        Failed to load table structure
      </div>
    )
  }

  return (
    <Tabs defaultValue="columns" className="flex h-full flex-col">
      <div className="border-b border-border px-4">
        <TabsList className="h-10">
          <TabsTrigger value="columns" className="gap-1.5">
            <Hash className="h-3.5 w-3.5" />
            Columns ({tableStructure.columns.length})
          </TabsTrigger>
          <TabsTrigger value="indexes" className="gap-1.5">
            <Key className="h-3.5 w-3.5" />
            Indexes ({tableStructure.indexes.length})
          </TabsTrigger>
          <TabsTrigger value="foreignKeys" className="gap-1.5">
            <Link2 className="h-3.5 w-3.5" />
            Foreign Keys ({tableStructure.foreignKeys.length})
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="columns" className="m-0 flex-1 overflow-auto">
        <ColumnsView columns={tableStructure.columns} />
      </TabsContent>

      <TabsContent value="indexes" className="m-0 flex-1 overflow-auto">
        <IndexesView indexes={tableStructure.indexes} />
      </TabsContent>

      <TabsContent value="foreignKeys" className="m-0 flex-1 overflow-auto">
        <ForeignKeysView foreignKeys={tableStructure.foreignKeys} />
      </TabsContent>
    </Tabs>
  )
}

interface ColumnsViewProps {
  columns: {
    name: string
    dataType: string
    nullable: boolean
    defaultValue?: string | null
    extra?: string | null
    key?: string | null
    comment?: string | null
  }[]
}

function ColumnsView({ columns }: ColumnsViewProps) {
  if (columns.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        No columns found
      </div>
    )
  }

  return (
    <div className="overflow-auto">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-muted/50">
          <tr>
            <th className="px-4 py-2 text-left font-medium text-muted-foreground">Name</th>
            <th className="px-4 py-2 text-left font-medium text-muted-foreground">Type</th>
            <th className="px-4 py-2 text-left font-medium text-muted-foreground">Nullable</th>
            <th className="px-4 py-2 text-left font-medium text-muted-foreground">Default</th>
            <th className="px-4 py-2 text-left font-medium text-muted-foreground">Extra</th>
            <th className="px-4 py-2 text-left font-medium text-muted-foreground">Key</th>
          </tr>
        </thead>
        <tbody>
          {columns.map((column, index) => (
            <tr
              key={column.name}
              className={cn(
                'border-b border-border hover:bg-muted/30',
                index % 2 === 0 ? 'bg-background' : 'bg-muted/10'
              )}
            >
              <td className="px-4 py-2 font-medium">{column.name}</td>
              <td className="px-4 py-2 font-mono text-xs text-blue-600 dark:text-blue-400">
                {column.dataType}
              </td>
              <td className="px-4 py-2">
                <span
                  className={cn(
                    'inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium',
                    column.nullable
                      ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                      : 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                  )}
                >
                  {column.nullable ? 'YES' : 'NO'}
                </span>
              </td>
              <td className="px-4 py-2 font-mono text-xs text-muted-foreground">
                {column.defaultValue ?? '-'}
              </td>
              <td className="px-4 py-2 text-muted-foreground">{column.extra || '-'}</td>
              <td className="px-4 py-2">
                {column.key && (
                  <span
                    className={cn(
                      'inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium',
                      column.key === 'PRI'
                        ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400'
                        : column.key === 'UNI'
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400'
                          : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400'
                    )}
                  >
                    {column.key}
                  </span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface IndexesViewProps {
  indexes: {
    name: string
    columns: string[]
    unique: boolean
    indexType?: string | null
  }[]
}

function IndexesView({ indexes }: IndexesViewProps) {
  if (indexes.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        No indexes found
      </div>
    )
  }

  return (
    <div className="overflow-auto">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-muted/50">
          <tr>
            <th className="px-4 py-2 text-left font-medium text-muted-foreground">Name</th>
            <th className="px-4 py-2 text-left font-medium text-muted-foreground">Type</th>
            <th className="px-4 py-2 text-left font-medium text-muted-foreground">Columns</th>
            <th className="px-4 py-2 text-left font-medium text-muted-foreground">Unique</th>
          </tr>
        </thead>
        <tbody>
          {indexes.map((index, i) => (
            <tr
              key={index.name}
              className={cn(
                'border-b border-border hover:bg-muted/30',
                i % 2 === 0 ? 'bg-background' : 'bg-muted/10'
              )}
            >
              <td className="px-4 py-2 font-medium">
                {index.name === 'PRIMARY' ? (
                  <span className="flex items-center gap-1.5">
                    <Key className="h-3.5 w-3.5 text-purple-500" />
                    {index.name}
                  </span>
                ) : (
                  index.name
                )}
              </td>
              <td className="px-4 py-2 font-mono text-xs text-muted-foreground">
                {index.indexType || 'BTREE'}
              </td>
              <td className="px-4 py-2">
                <div className="flex flex-wrap gap-1">
                  {index.columns.map((col) => (
                    <span
                      key={col}
                      className="inline-flex items-center rounded bg-muted px-1.5 py-0.5 font-mono text-xs"
                    >
                      {col}
                    </span>
                  ))}
                </div>
              </td>
              <td className="px-4 py-2">
                <span
                  className={cn(
                    'inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium',
                    index.unique
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-400'
                  )}
                >
                  {index.unique ? 'YES' : 'NO'}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

interface ForeignKeysViewProps {
  foreignKeys: {
    name: string
    column: string
    referenceTable: string
    referenceColumn: string
    onDelete?: string | null
    onUpdate?: string | null
  }[]
}

function ForeignKeysView({ foreignKeys }: ForeignKeysViewProps) {
  if (foreignKeys.length === 0) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        No foreign keys found
      </div>
    )
  }

  return (
    <div className="overflow-auto">
      <table className="w-full text-sm">
        <thead className="sticky top-0 bg-muted/50">
          <tr>
            <th className="px-4 py-2 text-left font-medium text-muted-foreground">Name</th>
            <th className="px-4 py-2 text-left font-medium text-muted-foreground">Column</th>
            <th className="px-4 py-2 text-left font-medium text-muted-foreground">References</th>
            <th className="px-4 py-2 text-left font-medium text-muted-foreground">On Delete</th>
            <th className="px-4 py-2 text-left font-medium text-muted-foreground">On Update</th>
          </tr>
        </thead>
        <tbody>
          {foreignKeys.map((fk, index) => (
            <tr
              key={fk.name}
              className={cn(
                'border-b border-border hover:bg-muted/30',
                index % 2 === 0 ? 'bg-background' : 'bg-muted/10'
              )}
            >
              <td className="px-4 py-2 font-medium">{fk.name}</td>
              <td className="px-4 py-2 font-mono text-xs">{fk.column}</td>
              <td className="px-4 py-2 font-mono text-xs">
                <span className="text-blue-600 dark:text-blue-400">{fk.referenceTable}</span>
                <span className="text-muted-foreground">.</span>
                <span>{fk.referenceColumn}</span>
              </td>
              <td className="px-4 py-2 text-muted-foreground">{fk.onDelete || 'RESTRICT'}</td>
              <td className="px-4 py-2 text-muted-foreground">{fk.onUpdate || 'RESTRICT'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
