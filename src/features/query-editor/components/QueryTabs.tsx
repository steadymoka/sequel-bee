import { Plus, X, FileCode } from 'lucide-react'
import { useQueryEditorStore, type QueryTab } from '@/stores'
import { cn } from '@/lib/utils'

interface QueryTabsProps {
  connectionId: string
  database: string
}

export function QueryTabs({ connectionId, database }: QueryTabsProps) {
  const { tabs, activeTabId, createTab, closeTab, setActiveTab } = useQueryEditorStore()

  // Filter tabs for current connection and database
  const visibleTabs = tabs.filter(
    (tab) => tab.connectionId === connectionId && tab.database === database
  )

  const handleNewTab = () => {
    createTab(connectionId, database)
  }

  const handleCloseTab = (e: React.MouseEvent, tabId: string) => {
    e.stopPropagation()
    closeTab(tabId)
  }

  return (
    <div className="flex items-center overflow-x-auto border-b border-border bg-muted/30">
      {visibleTabs.map((tab) => (
        <TabButton
          key={tab.id}
          tab={tab}
          isActive={tab.id === activeTabId}
          onClick={() => setActiveTab(tab.id)}
          onClose={(e) => handleCloseTab(e, tab.id)}
        />
      ))}

      <button
        onClick={handleNewTab}
        className="flex items-center gap-1 border-r border-border px-3 py-2 text-sm text-muted-foreground hover:bg-accent/50 hover:text-foreground"
        title="New Query (Cmd+N)"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  )
}

interface TabButtonProps {
  tab: QueryTab
  isActive: boolean
  onClick: () => void
  onClose: (e: React.MouseEvent) => void
}

function TabButton({ tab, isActive, onClick, onClose }: TabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'group flex items-center gap-2 border-r border-border px-3 py-2 text-sm',
        isActive
          ? 'bg-background text-foreground'
          : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
      )}
    >
      <FileCode className="h-4 w-4 shrink-0" />
      <span className="max-w-[120px] truncate">
        {tab.title}
        {tab.isDirty && <span className="ml-1 text-primary">•</span>}
      </span>
      <button
        onClick={onClose}
        className={cn(
          'rounded p-0.5 hover:bg-muted',
          isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        )}
        title="Close tab"
      >
        <X className="h-3 w-3" />
      </button>
    </button>
  )
}
