import { useState, type FormEvent } from 'react'
import { Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/lib/cn'

export interface SearchBarProps {
  initialValue?: string
  onSubmit?: (q: string) => void
  className?: string
  autoFocus?: boolean
}

export function SearchBar({ initialValue = '', onSubmit, className, autoFocus }: SearchBarProps) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [q, setQ] = useState(initialValue)

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const trimmed = q.trim()
    if (!trimmed) return
    onSubmit ? onSubmit(trimmed) : navigate(`/explore/search?q=${encodeURIComponent(trimmed)}`)
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={cn(
        'flex items-center gap-2',
        'h-10 px-3',
        'bg-paper border border-border-soft rounded-control',
        'transition-colors duration-fast ease-standard',
        'focus-within:border-border-strong',
        className,
      )}
    >
      <Search size={18} strokeWidth={1.5} className="text-meta shrink-0" />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t('Search articles, blogs, topics…')}
        autoFocus={autoFocus}
        className={cn(
          'flex-1 min-w-0',
          'bg-transparent border-0 outline-none',
          'text-body text-text',
          'placeholder:text-meta placeholder:font-serif placeholder:italic',
        )}
        aria-label={t('Search')}
      />
    </form>
  )
}
