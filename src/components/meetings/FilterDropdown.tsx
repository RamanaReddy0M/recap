import { ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FilterDropdownProps {
  label: string
  value: string
  options: string[]
  placeholder: string
  onChange: (value: string) => void
}

export function FilterDropdown({
  value,
  options,
  placeholder,
  onChange,
}: FilterDropdownProps) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{
          color: value ? 'var(--text-primary)' : 'var(--text-secondary)',
          backgroundColor: value ? 'var(--bg-surface)' : 'var(--bg-surface)',
        }}
        className={cn(
          'appearance-none pl-3 pr-8 py-1.5 rounded-lg text-sm min-w-[140px] font-medium',
          'bg-[var(--bg-surface)] border border-[var(--border-subtle)]',
          'hover:bg-[var(--bg-surface-raised)]',
          'focus:ring-1 focus:ring-[var(--accent)] focus:border-[var(--accent)] outline-none',
          'cursor-pointer transition-colors duration-150',
          value &&
            'border-[var(--accent)]/50 bg-[var(--accent)]/10 font-semibold'
        )}
      >
        <option value="" style={{ color: 'var(--text-secondary)', backgroundColor: 'var(--bg-surface)' }}>{placeholder}</option>
        {options.map((opt) => (
          <option key={opt} value={opt} style={{ color: 'var(--text-primary)', backgroundColor: 'var(--bg-surface)' }}>
            {opt}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] pointer-events-none"
      />
    </div>
  )
}
