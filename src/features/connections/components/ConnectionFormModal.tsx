import * as React from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
  Input,
  Label,
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
  Switch,
} from '@/components/ui'
import { Connection, SSHConfig } from '@/types/database'
import { useDatabase } from '@/hooks/useDatabase'

interface ConnectionFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  connection?: Connection | null
  onSave: (connection: Omit<Connection, 'id'>) => void
}

const CONNECTION_COLORS = [
  { value: 'gray', label: 'Gray', class: 'bg-gray-500' },
  { value: 'red', label: 'Red', class: 'bg-red-500' },
  { value: 'orange', label: 'Orange', class: 'bg-orange-500' },
  { value: 'yellow', label: 'Yellow', class: 'bg-yellow-500' },
  { value: 'green', label: 'Green', class: 'bg-green-500' },
  { value: 'blue', label: 'Blue', class: 'bg-blue-500' },
  { value: 'purple', label: 'Purple', class: 'bg-purple-500' },
  { value: 'pink', label: 'Pink', class: 'bg-pink-500' },
]

const DEFAULT_FORM_STATE = {
  name: '',
  host: 'localhost',
  port: 3306,
  username: 'root',
  password: '',
  database: '',
  color: 'gray',
  useSSH: false,
  sshHost: '',
  sshPort: 22,
  sshUsername: '',
  sshPassword: '',
  sshKeyPath: '',
  useSSL: false,
  connectionTimeout: 30,
}

export function ConnectionFormModal({
  open,
  onOpenChange,
  connection,
  onSave,
}: ConnectionFormModalProps) {
  const [formState, setFormState] = React.useState(DEFAULT_FORM_STATE)
  const [activeTab, setActiveTab] = React.useState('standard')
  const [isTesting, setIsTesting] = React.useState(false)
  const [testResult, setTestResult] = React.useState<{
    success: boolean
    message: string
  } | null>(null)

  const { testConnection } = useDatabase()

  React.useEffect(() => {
    if (connection) {
      setFormState({
        name: connection.name,
        host: connection.host,
        port: connection.port,
        username: connection.username,
        password: connection.password || '',
        database: connection.database || '',
        color: connection.color || 'gray',
        useSSH: !!connection.sshConfig,
        sshHost: connection.sshConfig?.host || '',
        sshPort: connection.sshConfig?.port || 22,
        sshUsername: connection.sshConfig?.username || '',
        sshPassword: connection.sshConfig?.password || '',
        sshKeyPath: connection.sshConfig?.privateKeyPath || '',
        useSSL: connection.useSSL || false,
        connectionTimeout: connection.connectionTimeout || 30,
      })
    } else {
      setFormState(DEFAULT_FORM_STATE)
    }
    setTestResult(null)
  }, [connection, open])

  const updateField = <K extends keyof typeof formState>(
    field: K,
    value: (typeof formState)[K]
  ) => {
    setFormState((prev) => ({ ...prev, [field]: value }))
    setTestResult(null)
  }

  const handleTestConnection = async () => {
    setIsTesting(true)
    setTestResult(null)

    try {
      const config = buildConnectionConfig()
      await testConnection(config)
      setTestResult({ success: true, message: 'Connection successful!' })
    } catch (error) {
      setTestResult({
        success: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      })
    } finally {
      setIsTesting(false)
    }
  }

  const buildConnectionConfig = () => {
    const sshConfig: SSHConfig | undefined = formState.useSSH
      ? {
          host: formState.sshHost,
          port: formState.sshPort,
          username: formState.sshUsername,
          password: formState.sshPassword || undefined,
          privateKeyPath: formState.sshKeyPath || undefined,
        }
      : undefined

    return {
      name: formState.name || 'Untitled Connection',
      host: formState.host,
      port: formState.port,
      username: formState.username,
      password: formState.password || undefined,
      database: formState.database || undefined,
      color: formState.color,
      sshConfig,
      useSSL: formState.useSSL,
      connectionTimeout: formState.connectionTimeout,
    }
  }

  const handleSave = () => {
    const config = buildConnectionConfig()
    onSave(config)
    onOpenChange(false)
  }

  const isValid = formState.host && formState.username

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{connection ? 'Edit Connection' : 'New Connection'}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Connection Name & Color */}
          <div className="flex gap-4">
            <div className="flex-1 space-y-2">
              <Label htmlFor="name">Connection Name</Label>
              <Input
                id="name"
                placeholder="My Database"
                value={formState.name}
                onChange={(e) => updateField('name', e.target.value)}
              />
            </div>
            <div className="w-32 space-y-2">
              <Label>Color</Label>
              <Select
                value={formState.color}
                onValueChange={(value) => updateField('color', value)}
              >
                <SelectTrigger>
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-3 w-3 rounded-full ${CONNECTION_COLORS.find((c) => c.value === formState.color)?.class}`}
                    />
                    <SelectValue />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {CONNECTION_COLORS.map((color) => (
                    <SelectItem key={color.value} value={color.value}>
                      <div className="flex items-center gap-2">
                        <span className={`h-3 w-3 rounded-full ${color.class}`} />
                        {color.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="standard">Standard</TabsTrigger>
              <TabsTrigger value="ssh">SSH</TabsTrigger>
              <TabsTrigger value="advanced">Advanced</TabsTrigger>
            </TabsList>

            {/* Standard Tab */}
            <TabsContent value="standard" className="space-y-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 space-y-2">
                  <Label htmlFor="host">Host</Label>
                  <Input
                    id="host"
                    placeholder="localhost"
                    value={formState.host}
                    onChange={(e) => updateField('host', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="port">Port</Label>
                  <Input
                    id="port"
                    type="number"
                    placeholder="3306"
                    value={formState.port}
                    onChange={(e) => updateField('port', parseInt(e.target.value) || 3306)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    placeholder="root"
                    value={formState.username}
                    onChange={(e) => updateField('username', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={formState.password}
                    onChange={(e) => updateField('password', e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="database">Database (optional)</Label>
                <Input
                  id="database"
                  placeholder="my_database"
                  value={formState.database}
                  onChange={(e) => updateField('database', e.target.value)}
                />
              </div>
            </TabsContent>

            {/* SSH Tab */}
            <TabsContent value="ssh" className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Enable SSH Tunnel</Label>
                  <p className="text-sm text-muted-foreground">
                    Connect through an SSH tunnel for secure access
                  </p>
                </div>
                <Switch
                  checked={formState.useSSH}
                  onCheckedChange={(checked) => updateField('useSSH', checked)}
                />
              </div>

              {formState.useSSH && (
                <>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="col-span-2 space-y-2">
                      <Label htmlFor="sshHost">SSH Host</Label>
                      <Input
                        id="sshHost"
                        placeholder="ssh.example.com"
                        value={formState.sshHost}
                        onChange={(e) => updateField('sshHost', e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sshPort">SSH Port</Label>
                      <Input
                        id="sshPort"
                        type="number"
                        placeholder="22"
                        value={formState.sshPort}
                        onChange={(e) => updateField('sshPort', parseInt(e.target.value) || 22)}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sshUsername">SSH Username</Label>
                    <Input
                      id="sshUsername"
                      placeholder="ubuntu"
                      value={formState.sshUsername}
                      onChange={(e) => updateField('sshUsername', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sshPassword">SSH Password (or leave empty for key auth)</Label>
                    <Input
                      id="sshPassword"
                      type="password"
                      placeholder="••••••••"
                      value={formState.sshPassword}
                      onChange={(e) => updateField('sshPassword', e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sshKeyPath">Private Key Path (optional)</Label>
                    <Input
                      id="sshKeyPath"
                      placeholder="~/.ssh/id_rsa"
                      value={formState.sshKeyPath}
                      onChange={(e) => updateField('sshKeyPath', e.target.value)}
                    />
                  </div>
                </>
              )}
            </TabsContent>

            {/* Advanced Tab */}
            <TabsContent value="advanced" className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Use SSL</Label>
                  <p className="text-sm text-muted-foreground">
                    Enable SSL/TLS encryption for the connection
                  </p>
                </div>
                <Switch
                  checked={formState.useSSL}
                  onCheckedChange={(checked) => updateField('useSSL', checked)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="timeout">Connection Timeout (seconds)</Label>
                <Input
                  id="timeout"
                  type="number"
                  min={1}
                  max={300}
                  value={formState.connectionTimeout}
                  onChange={(e) => updateField('connectionTimeout', parseInt(e.target.value) || 30)}
                />
              </div>
            </TabsContent>
          </Tabs>

          {/* Test Result */}
          {testResult && (
            <div
              className={`rounded-md p-3 text-sm ${
                testResult.success
                  ? 'bg-green-500/10 text-green-600 dark:text-green-400'
                  : 'bg-red-500/10 text-red-600 dark:text-red-400'
              }`}
            >
              {testResult.message}
            </div>
          )}
        </div>

        <DialogFooter>
          <div className="flex w-full justify-between">
            <Button
              variant="outline"
              onClick={handleTestConnection}
              disabled={!isValid || isTesting}
            >
              {isTesting ? 'Testing...' : 'Test Connection'}
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={!isValid}>
                Save
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
