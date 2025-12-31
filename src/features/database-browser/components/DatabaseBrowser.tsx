import { useEffect } from 'react'
import { RefreshCw, Table2, Columns, FileText, Terminal } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui'
import { useDatabaseBrowserStore } from '@/stores'
import { DatabaseSelector } from './DatabaseSelector'
import { TableList } from './TableList'
import { StructureTab } from './StructureTab'
import { ContentsTab } from './ContentsTab'
import { QueryEditor } from '@/features/query-editor'

interface DatabaseBrowserProps {
  connectionId: string
}

export function DatabaseBrowser({ connectionId }: DatabaseBrowserProps) {
  const { setConnectionId, currentDatabase, currentTable, activeTab, setActiveTab, refresh } =
    useDatabaseBrowserStore()

  useEffect(() => {
    setConnectionId(connectionId)
    return () => setConnectionId(null)
  }, [connectionId, setConnectionId])

  return (
    <div className="flex h-full">
      {/* Left Sidebar - Tables */}
      <div className="flex w-56 flex-col border-r border-border bg-card">
        {/* Database Selector */}
        <div className="border-b border-border p-3">
          <DatabaseSelector />
        </div>

        {/* Table List */}
        {currentDatabase && (
          <div className="flex-1 overflow-hidden">
            <TableList />
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {currentDatabase ? (
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as 'structure' | 'contents' | 'query')}
            className="flex flex-1 flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-4 py-2">
              <TabsList className="h-9">
                <TabsTrigger value="structure" className="gap-1.5" disabled={!currentTable}>
                  <Columns className="h-4 w-4" />
                  Structure
                </TabsTrigger>
                <TabsTrigger value="contents" className="gap-1.5" disabled={!currentTable}>
                  <FileText className="h-4 w-4" />
                  Contents
                </TabsTrigger>
                <TabsTrigger value="query" className="gap-1.5">
                  <Terminal className="h-4 w-4" />
                  Query
                </TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-2">
                {currentTable && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Table2 className="h-4 w-4" />
                    <span>{currentTable}</span>
                  </div>
                )}
                <button onClick={refresh} className="rounded p-1.5 hover:bg-accent" title="Refresh">
                  <RefreshCw className="h-4 w-4 text-muted-foreground" />
                </button>
              </div>
            </div>

            <TabsContent value="structure" className="m-0 flex-1 overflow-hidden">
              {currentTable ? (
                <StructureTab />
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <Columns className="mx-auto mb-3 h-10 w-10 opacity-50" />
                    <p>Select a table to view structure</p>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="contents" className="m-0 flex-1 overflow-hidden">
              {currentTable ? (
                <ContentsTab />
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  <div className="text-center">
                    <FileText className="mx-auto mb-3 h-10 w-10 opacity-50" />
                    <p>Select a table to view contents</p>
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="query" className="m-0 flex-1 overflow-hidden">
              <QueryEditor connectionId={connectionId} database={currentDatabase} />
            </TabsContent>
          </Tabs>
        ) : (
          <div className="flex flex-1 items-center justify-center text-muted-foreground">
            <div className="text-center">
              <Table2 className="mx-auto mb-4 h-12 w-12 opacity-50" />
              <p>Select a database to get started</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
