import { useState } from 'react'
import { Download, Copy, Check, AlertCircle, Clock, Rows3 } from 'lucide-react'
import {
  Button,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui'
import { cn } from '@/lib/utils'
import type { QueryResult } from '@/types'

interface ResultsPanelProps {
  results: QueryResult | null
  error: string | null
  executionTime: number | null
  isExecuting: boolean
}

type ExportFormat = 'csv' | 'json' | 'sql' | 'markdown'

export function ResultsPanel({ results, error, executionTime, isExecuting }: ResultsPanelProps) {
  const [copied, setCopied] = useState(false)

  if (isExecuting) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span>Executing query...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex h-full flex-col">
        <ResultsHeader rowCount={0} executionTime={executionTime} hasError={true} />
        <div className="flex-1 overflow-auto p-4">
          <div className="flex items-start gap-3 rounded-lg bg-red-500/10 p-4 text-red-600 dark:text-red-400">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <p className="font-medium">Query Error</p>
              <p className="mt-1 whitespace-pre-wrap text-sm">{error}</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!results) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        <div className="text-center">
          <Rows3 className="mx-auto mb-3 h-10 w-10 opacity-50" />
          <p>Run a query to see results</p>
          <p className="mt-1 text-sm">Press Cmd+Enter to execute</p>
        </div>
      </div>
    )
  }

  const handleCopy = async () => {
    const text = resultsToText(results)
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleExport = (format: ExportFormat) => {
    const content = exportResults(results, format)
    const mimeTypes = {
      csv: 'text/csv',
      json: 'application/json',
      sql: 'text/sql',
      markdown: 'text/markdown',
    }
    const extensions = {
      csv: 'csv',
      json: 'json',
      sql: 'sql',
      markdown: 'md',
    }

    const blob = new Blob([content], { type: mimeTypes[format] })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `query_results.${extensions[format]}`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="flex h-full flex-col">
      <ResultsHeader
        rowCount={results.rowCount}
        executionTime={executionTime}
        affectedRows={results.affectedRows}
        onCopy={handleCopy}
        copied={copied}
        onExport={handleExport}
      />

      {results.rows.length > 0 ? (
        <div className="flex-1 overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-muted/50">
              <tr>
                {results.columns.map((column) => (
                  <th
                    key={column.name}
                    className="whitespace-nowrap px-4 py-2 text-left font-medium text-muted-foreground"
                  >
                    {column.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {results.rows.map((row, rowIndex) => (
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
      ) : (
        <div className="flex flex-1 items-center justify-center text-muted-foreground">
          <div className="text-center">
            <Check className="mx-auto mb-3 h-10 w-10 text-green-500" />
            <p>Query executed successfully</p>
            {results.affectedRows > 0 && (
              <p className="mt-1 text-sm">{results.affectedRows} row(s) affected</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

interface ResultsHeaderProps {
  rowCount: number
  executionTime: number | null
  affectedRows?: number
  hasError?: boolean
  onCopy?: () => void
  copied?: boolean
  onExport?: (format: ExportFormat) => void
}

function ResultsHeader({
  rowCount,
  executionTime,
  affectedRows,
  hasError,
  onCopy,
  copied,
  onExport,
}: ResultsHeaderProps) {
  return (
    <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-2">
      <div className="flex items-center gap-4 text-sm">
        {hasError ? (
          <span className="font-medium text-red-500">Error</span>
        ) : (
          <>
            <span className="text-muted-foreground">
              {rowCount > 0 ? `${rowCount.toLocaleString()} row(s)` : 'No rows'}
            </span>
            {affectedRows !== undefined && affectedRows > 0 && (
              <span className="text-muted-foreground">
                {affectedRows.toLocaleString()} affected
              </span>
            )}
          </>
        )}
        {executionTime !== null && (
          <span className="flex items-center gap-1 text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            {executionTime < 1000 ? `${executionTime}ms` : `${(executionTime / 1000).toFixed(2)}s`}
          </span>
        )}
      </div>

      {!hasError && rowCount > 0 && (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onCopy}>
            {copied ? (
              <>
                <Check className="mr-1 h-4 w-4" />
                Copied
              </>
            ) : (
              <>
                <Copy className="mr-1 h-4 w-4" />
                Copy
              </>
            )}
          </Button>

          <Select onValueChange={(v) => onExport?.(v as ExportFormat)}>
            <SelectTrigger className="h-8 w-28">
              <Download className="mr-1 h-4 w-4" />
              <SelectValue placeholder="Export" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="csv">CSV</SelectItem>
              <SelectItem value="json">JSON</SelectItem>
              <SelectItem value="sql">SQL INSERT</SelectItem>
              <SelectItem value="markdown">Markdown</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}
    </div>
  )
}

function resultsToText(results: QueryResult): string {
  const headers = results.columns.map((c) => c.name).join('\t')
  const rows = results.rows
    .map((row) => row.map((cell) => (cell === null ? 'NULL' : String(cell))).join('\t'))
    .join('\n')
  return `${headers}\n${rows}`
}

function exportResults(results: QueryResult, format: ExportFormat): string {
  switch (format) {
    case 'csv': {
      const headers = results.columns.map((c) => `"${c.name}"`).join(',')
      const rows = results.rows
        .map((row) =>
          row
            .map((cell) => {
              if (cell === null) return ''
              const str = String(cell)
              return str.includes(',') || str.includes('"') || str.includes('\n')
                ? `"${str.replace(/"/g, '""')}"`
                : str
            })
            .join(',')
        )
        .join('\n')
      return `${headers}\n${rows}`
    }

    case 'json': {
      const data = results.rows.map((row) => {
        const obj: Record<string, unknown> = {}
        results.columns.forEach((col, i) => {
          obj[col.name] = row[i]
        })
        return obj
      })
      return JSON.stringify(data, null, 2)
    }

    case 'sql': {
      const tableName = 'table_name'
      const columns = results.columns.map((c) => `\`${c.name}\``).join(', ')
      const values = results.rows
        .map((row) => {
          const vals = row
            .map((cell) => {
              if (cell === null) return 'NULL'
              if (typeof cell === 'number') return String(cell)
              return `'${String(cell).replace(/'/g, "''")}'`
            })
            .join(', ')
          return `(${vals})`
        })
        .join(',\n')
      return `INSERT INTO \`${tableName}\` (${columns})\nVALUES\n${values};`
    }

    case 'markdown': {
      const headers = results.columns.map((c) => c.name)
      const separator = headers.map(() => '---')
      const rows = results.rows.map((row) =>
        row.map((cell) => (cell === null ? '_NULL_' : String(cell)))
      )

      return [
        `| ${headers.join(' | ')} |`,
        `| ${separator.join(' | ')} |`,
        ...rows.map((row) => `| ${row.join(' | ')} |`),
      ].join('\n')
    }
  }
}
