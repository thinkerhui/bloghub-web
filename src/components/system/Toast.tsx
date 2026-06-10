import { useEffect, useState } from 'react'
import { Check, AlertCircle, Info } from 'lucide-react'
import { cn } from '@/lib/cn'

type ToastKind = 'success' | 'error' | 'info'

interface ToastItem {
  id: number
  kind: ToastKind
  message: string
  duration: number
}

let _id = 0
const _listeners = new Set<(items: ToastItem[]) => void>()
let _items: ToastItem[] = []

function emit() {
  for (const fn of _listeners) fn(_items)
}

export const toast = {
  success: (message: string, duration = 2000) => push('success', message, duration),
  error: (message: string, duration = 3500) => push('error', message, duration),
  info: (message: string, duration = 2500) => push('info', message, duration),
}

function push(kind: ToastKind, message: string, duration: number) {
  const id = ++_id
  _items = [..._items, { id, kind, message, duration }]
  emit()
  setTimeout(() => {
    _items = _items.filter((t) => t.id !== id)
    emit()
  }, duration)
}

export function ToastViewport() {
  const [items, setItems] = useState<ToastItem[]>(_items)
  useEffect(() => {
    _listeners.add(setItems)
    return () => { _listeners.delete(setItems) }
  }, [])

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-3 inset-x-0 z-50 flex flex-col items-center gap-2 pointer-events-none"
    >
      {items.map((t) => (
        <ToastView key={t.id} item={t} />
      ))}
    </div>
  )
}

function ToastView({ item }: { item: ToastItem }) {
  const Icon = item.kind === 'success' ? Check : item.kind === 'error' ? AlertCircle : Info
  const color = item.kind === 'success' ? 'text-teal' : item.kind === 'error' ? 'text-red' : 'text-amber'
  return (
    <div
      className={cn(
        'pointer-events-auto',
        'inline-flex items-center gap-2',
        'min-w-0 max-w-[90vw]',
        'h-10 px-3',
        'bg-paper border border-border-strong rounded-control',
        'shadow-sm',
        'animate-fade-in',
      )}
    >
      <Icon size={16} strokeWidth={1.5} className={cn('shrink-0', color)} />
      <span className="text-body text-text truncate">{item.message}</span>
    </div>
  )
}
