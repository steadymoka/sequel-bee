import { useParams } from 'react-router-dom'
import { DatabaseBrowser } from '@/features/database-browser'

export function DatabaseBrowserPage() {
  const { connectionId } = useParams<{ connectionId: string }>()

  if (!connectionId) {
    return (
      <div className="flex h-full items-center justify-center text-muted-foreground">
        No connection selected
      </div>
    )
  }

  return <DatabaseBrowser connectionId={connectionId} />
}
