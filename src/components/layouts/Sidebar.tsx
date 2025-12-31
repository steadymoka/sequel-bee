// Sidebar component

import { Plus, RefreshCw } from 'lucide-react'
import { useAppStore } from '@/stores'
import { ConnectionList } from '@/features/connections'
import type { Connection } from '@/types'

interface SidebarProps {
  onNewConnection?: () => void
  onEditConnection?: (connection: Connection) => void
  onSelectConnection?: (connection: Connection) => void
}

export function Sidebar({ onNewConnection, onEditConnection, onSelectConnection }: SidebarProps) {
  const { sidebarCollapsed, activeConnectionId, activeDatabase } = useAppStore()

  if (sidebarCollapsed) {
    return (
      <aside className="flex w-12 flex-col items-center border-r border-border bg-card py-3">
        <button
          onClick={onNewConnection}
          className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          title="New Connection"
        >
          <Plus className="h-5 w-5" />
        </button>
      </aside>
    )
  }

  return (
    <aside className="flex w-64 flex-col border-r border-border bg-card">
      {/* Connection List */}
      <div className="flex-1 overflow-hidden">
        <ConnectionList
          onNew={onNewConnection || (() => {})}
          onEdit={onEditConnection || (() => {})}
          onSelect={onSelectConnection || (() => {})}
        />
      </div>

      {/* Tables Section (shown when connected) */}
      {activeConnectionId && activeDatabase && (
        <>
          <div className="flex items-center justify-between border-t border-border px-3 py-2">
            <span className="text-xs font-medium uppercase text-muted-foreground">Tables</span>
            <button
              className="rounded p-1 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              title="Refresh"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="max-h-64 overflow-y-auto border-t border-border p-2">
            {/* Placeholder for tables */}
            <p className="py-4 text-center text-sm text-muted-foreground">
              Select a database to view tables
            </p>
          </div>
        </>
      )}
    </aside>
  )
}
