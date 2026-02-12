import { Link, useLocation } from 'react-router-dom'
import { Video, Calendar, History } from 'lucide-react'
import { cn } from '@/lib/utils'

const navItems = [
  { to: '/recordings', label: 'Recordings', icon: Video },
  { to: '/meetings', label: 'Meetings', icon: Calendar },
  { to: '/history', label: 'History', icon: History },
] as const

export function Sidebar() {
  const location = useLocation()

  return (
    <aside className="fixed left-0 top-14 bottom-0 w-64 border-r border-[var(--border-subtle)] bg-[var(--bg-base)] z-40">
      <nav className="p-4 space-y-1">
        {navItems.map(({ to, label, icon: Icon }) => {
          const active =
            location.pathname === to ||
            (to !== '/meetings' && to !== '/history' && location.pathname.startsWith(to)) ||
            (to === '/meetings' &&
              (location.pathname === '/meetings' || location.pathname.startsWith('/meetings/'))) ||
            (to === '/history' && location.pathname === '/history')

          return (
            <Link
              key={to}
              to={to}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors duration-150',
                active
                  ? 'bg-[var(--accent-muted)] font-medium text-[var(--text-primary)]'
                  : 'text-[var(--text-tertiary)] hover:bg-[var(--bg-surface-raised)] hover:text-[var(--text-secondary)]'
              )}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span>{label}</span>
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
