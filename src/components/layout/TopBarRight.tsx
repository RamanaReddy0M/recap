import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/stores/authStore'

function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

export function TopBarRight() {
  const navigate = useNavigate()
  const { user, disconnect } = useAuthStore()

  const handleExit = () => {
    disconnect()
    toast.success('Disconnected. Enter a new API key to continue.')
    navigate('/', { replace: true })
  }

  if (!user) return null

  return (
    <div className="flex items-center gap-3">
      {/* Account Info */}
      <div className="flex items-center gap-2 text-sm">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-surface-raised)] text-xs font-medium text-[var(--text-secondary)]">
          {getInitials(user.name)}
        </span>
        <div className="flex flex-col">
          <span className="text-sm font-medium text-[var(--text-primary)] leading-tight">
            {user.name}
          </span>
          <span className="text-xs text-[var(--text-tertiary)] leading-tight truncate max-w-[150px]">
            {user.email}
          </span>
        </div>
      </div>

      {/* Exit Button */}
      <Button variant="ghost" size="sm" className="h-9 gap-1.5" onClick={handleExit}>
        <LogOut className="h-4 w-4" />
        <span>Exit</span>
      </Button>
    </div>
  )
}
