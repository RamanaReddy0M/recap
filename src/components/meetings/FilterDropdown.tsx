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
        className={cn(
          'appearance-none pl-3 pr-8 py-1.5 rounded-lg text-sm min-w-[140px]',
          'bg-[var(--bg-surface)] border border-[var(--border-subtle)]',
          'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-raised)]',
          'focus:ring-1 focus:ring-[var(--accent)] focus:border-[var(--accent)] outline-none',
          'cursor-pointer transition-colors duration-150',
          value &&
            'border-[var(--accent)]/30 bg-[var(--accent)]/5 text-[var(--text-primary)]'
        )}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>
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
