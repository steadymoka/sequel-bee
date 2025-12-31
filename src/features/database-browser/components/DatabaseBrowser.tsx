import { useEffect } from 'react'
import { RefreshCw, Table2, Columns, FileText } from 'lucide-react'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui'
import { useDatabaseBrowserStore } from '@/stores'
import { DatabaseSelector } from './DatabaseSelector'
import { TableList } from './TableList'
import { StructureTab } from './StructureTab'
import { ContentsTab } from './ContentsTab'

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
        {currentTable ? (
          <>
            {/* Table Header */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-2">
                <Table2 className="h-5 w-5 text-muted-foreground" />
                <h2 className="text-lg font-semibold">{currentTable}</h2>
              </div>
              <button onClick={refresh} className="rounded p-2 hover:bg-accent" title="Refresh">
                <RefreshCw className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>

            {/* Tabs */}
            <Tabs
              value={activeTab}
              onValueChange={(v) => setActiveTab(v as 'structure' | 'contents')}
              className="flex flex-1 flex-col overflow-hidden"
            >
              <div className="border-b border-border px-4">
                <TabsList className="h-10">
                  <TabsTrigger value="structure" className="gap-1.5">
                    <Columns className="h-4 w-4" />
                    Structure
                  </TabsTrigger>
                  <TabsTrigger value="contents" className="gap-1.5">
                    <FileText className="h-4 w-4" />
                    Contents
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="structure" className="m-0 flex-1 overflow-hidden">
                <StructureTab />
              </TabsContent>

              <TabsContent value="contents" className="m-0 flex-1 overflow-hidden">
                <ContentsTab />
              </TabsContent>
            </Tabs>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center text-muted-foreground">
            {currentDatabase ? (
              <div className="text-center">
                <Table2 className="mx-auto mb-4 h-12 w-12 opacity-50" />
                <p>Select a table to browse</p>
              </div>
            ) : (
              <div className="text-center">
                <Table2 className="mx-auto mb-4 h-12 w-12 opacity-50" />
                <p>Select a database to get started</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
