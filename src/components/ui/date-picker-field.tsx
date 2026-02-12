import * as React from 'react'
import { format } from 'date-fns'
import { DayPicker } from 'react-day-picker'
import { CalendarIcon } from 'lucide-react'
import 'react-day-picker/style.css'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'
import { dateToISO } from '@/lib/format'

const displayFormat = 'MMM d, yyyy'

export interface DatePickerFieldProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  label?: string
  className?: string
  fromDate?: Date
  toDate?: Date
}

export function DatePickerField({
  value,
  onChange,
  placeholder = 'Pick date',
  label,
  className,
  fromDate,
  toDate,
}: DatePickerFieldProps) {
  const [open, setOpen] = React.useState(false)
  const selectedDate = value ? new Date(value + 'T12:00:00') : undefined

  const handleSelect = React.useCallback(
    (date: Date | undefined) => {
      if (!date) return
      onChange(dateToISO(date))
      setOpen(false)
    },
    [onChange]
  )

  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      {label && (
        <span className="text-caption text-[var(--text-secondary)] whitespace-nowrap">
          {label}
        </span>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            className={cn(
              'inline-flex h-9 min-w-[10rem] items-center justify-between gap-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-base)] px-3 py-2 text-left text-[13px] text-[var(--text-primary)] transition-colors',
              'hover:border-[var(--text-tertiary)] focus:border-[var(--accent)] focus:outline-none focus:ring-1 focus:ring-[var(--accent)]'
            )}
          >
            <span className={value ? '' : 'text-[var(--text-disabled)]'}>
              {value ? format(new Date(value + 'T12:00:00'), displayFormat) : placeholder}
            </span>
            <CalendarIcon className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
          </button>
        </PopoverTrigger>
        <PopoverContent className="p-0" align="start">
          <div className="rdp-root p-3">
            <DayPicker
              mode="single"
              selected={selectedDate}
              onSelect={handleSelect}
              defaultMonth={selectedDate}
              fromDate={fromDate}
              toDate={toDate}
              showOutsideDays={false}
              captionLayout="dropdown"
              fromYear={2014}
              toYear={new Date().getFullYear() + 1}
              className="rounded-lg border-0"
            />
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
