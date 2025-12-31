// Welcome page shown when no connection is active

import { Database, Plus, Zap } from 'lucide-react'

interface WelcomePageProps {
  onNewConnection?: () => void
}

export function WelcomePage({ onNewConnection }: WelcomePageProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center p-8">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
          <span className="text-5xl">🐝</span>
        </div>

        <h1 className="text-2xl font-bold">Welcome to Sequel Bee</h1>
        <p className="mt-2 text-muted-foreground">
          A modern MySQL client for macOS with AI-powered query assistance.
        </p>

        <div className="mt-8">
          <button
            onClick={onNewConnection}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-5 w-5" />
            New Connection
          </button>
        </div>

        <div className="mt-12 grid gap-4 text-left">
          <Feature
            icon={<Database className="h-5 w-5" />}
            title="Database Browser"
            description="Explore tables, view structure, and browse data with ease."
          />
          <Feature
            icon={<Zap className="h-5 w-5" />}
            title="AI Query Assistant"
            description="Generate SQL queries from natural language descriptions."
          />
        </div>
      </div>
    </div>
  )
}

interface FeatureProps {
  icon: React.ReactNode
  title: string
  description: string
}

function Feature({ icon, title, description }: FeatureProps) {
  return (
    <div className="flex gap-3 rounded-lg border border-border bg-card p-4">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
        {icon}
      </div>
      <div>
        <h3 className="font-medium">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  )
}
