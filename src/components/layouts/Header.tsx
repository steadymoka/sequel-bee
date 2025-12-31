// Header component

import { Database, Moon, Sun, Monitor, PanelLeftClose, PanelLeft } from 'lucide-react'
import { useAppStore } from '@/stores'
import { useTheme } from '@/hooks'
import { cn } from '@/lib/utils'

export function Header() {
  const { sidebarCollapsed, toggleSidebar, activeConnectionId } = useAppStore()
  const { theme, setTheme } = useTheme()

  const cycleTheme = () => {
    const themes = ['light', 'dark', 'system'] as const
    const currentIndex = themes.indexOf(theme)
    const nextIndex = (currentIndex + 1) % themes.length
    setTheme(themes[nextIndex])
  }

  const ThemeIcon = theme === 'light' ? Sun : theme === 'dark' ? Moon : Monitor

  return (
    <header className="flex h-12 items-center justify-between border-b border-border bg-card px-4">
      <div className="flex items-center gap-3">
        <button
          onClick={toggleSidebar}
          className="rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? (
            <PanelLeft className="h-5 w-5" />
          ) : (
            <PanelLeftClose className="h-5 w-5" />
          )}
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xl">🐝</span>
          <span className="font-semibold">Sequel Bee</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {activeConnectionId && (
          <div className="flex items-center gap-2 rounded-md bg-accent px-2.5 py-1 text-sm">
            <Database className="h-4 w-4 text-primary" />
            <span className="text-muted-foreground">Connected</span>
          </div>
        )}

        <button
          onClick={cycleTheme}
          className={cn(
            'rounded-md p-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground'
          )}
          title={`Theme: ${theme}`}
        >
          <ThemeIcon className="h-5 w-5" />
        </button>
      </div>
    </header>
  )
}
