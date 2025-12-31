import { useEffect, useCallback } from 'react'
import { Play, Square, History } from 'lucide-react'
import { Button } from '@/components/ui'
import { useQueryEditorStore } from '@/stores'
import { QueryTabs } from './QueryTabs'
import { SqlEditor } from './SqlEditor'
import { ResultsPanel } from './ResultsPanel'

interface QueryEditorProps {
  connectionId: string
  database: string
}

export function QueryEditor({ connectionId, database }: QueryEditorProps) {
  const { tabs, activeTabId, createTab, updateTabContent, executeQuery, getActiveTab } =
    useQueryEditorStore()

  // Create initial tab if none exists for this connection/database
  useEffect(() => {
    const existingTab = tabs.find(
      (tab) => tab.connectionId === connectionId && tab.database === database
    )
    if (!existingTab) {
      createTab(connectionId, database)
    }
  }, [connectionId, database, tabs, createTab])

  const activeTab = getActiveTab()

  const handleExecute = useCallback(() => {
    if (activeTabId) {
      executeQuery(activeTabId)
    }
  }, [activeTabId, executeQuery])

  const handleContentChange = useCallback(
    (content: string) => {
      if (activeTabId) {
        updateTabContent(activeTabId, content)
      }
    },
    [activeTabId, updateTabContent]
  )

  if (!activeTab || activeTab.connectionId !== connectionId || activeTab.database !== database) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        <div className="text-center">
          <History className="mx-auto mb-3 h-10 w-10 opacity-50" />
          <p>No query tab open</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      {/* Tabs */}
      <QueryTabs connectionId={connectionId} database={database} />

      {/* Editor */}
      <div className="flex min-h-0 flex-1 flex-col">
        <div className="h-[200px] flex-shrink-0">
          <SqlEditor
            value={activeTab.content}
            onChange={handleContentChange}
            onExecute={handleExecute}
            placeholder="Write your SQL query here... (Cmd+Enter to execute)"
          />
        </div>

        {/* Toolbar */}
        <div className="flex items-center justify-between border-b border-border bg-muted/30 px-4 py-2">
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              onClick={handleExecute}
              disabled={activeTab.isExecuting || !activeTab.content.trim()}
            >
              {activeTab.isExecuting ? (
                <>
                  <Square className="mr-1 h-4 w-4" />
                  Running...
                </>
              ) : (
                <>
                  <Play className="mr-1 h-4 w-4" />
                  Run
                </>
              )}
            </Button>
          </div>

          <div className="text-xs text-muted-foreground">
            Press <kbd className="rounded border border-border bg-muted px-1.5 py-0.5">⌘</kbd>
            <span className="mx-0.5">+</span>
            <kbd className="rounded border border-border bg-muted px-1.5 py-0.5">Enter</kbd> to
            execute
          </div>
        </div>

        {/* Results */}
        <div className="min-h-0 flex-1 overflow-hidden">
          <ResultsPanel
            results={activeTab.results}
            error={activeTab.error}
            executionTime={activeTab.executionTime}
            isExecuting={activeTab.isExecuting}
          />
        </div>
      </div>
    </div>
  )
}
