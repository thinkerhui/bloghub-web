import { useEffect, useState } from 'react'
import { X, Download } from 'lucide-react'
import { Button } from '@/components/primitives/Button'
import { BrandMark } from '@/components/brand/BrandMark'
import { IconButton } from '@/components/primitives/IconButton'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const DISMISS_KEY = 'bloghub.pwa.prompt.dismissed'

/**
 * InstallPrompt — 底部 Sheet 弹出（不用全屏弹窗）
 * 仅在浏览器触发 beforeinstallprompt 且用户未主动 dismiss 时显示
 */
export function InstallPrompt() {
  const [event, setEvent] = useState<BeforeInstallPromptEvent | null>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function onPrompt(e: Event) {
      e.preventDefault()
      if (localStorage.getItem(DISMISS_KEY) === '1') return
      setEvent(e as BeforeInstallPromptEvent)
      // 3 秒后柔和出现
      setTimeout(() => setOpen(true), 3000)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  async function handleInstall() {
    if (!event) return
    await event.prompt()
    const { outcome } = await event.userChoice
    if (outcome === 'accepted') setOpen(false)
  }

  function handleDismiss() {
    localStorage.setItem(DISMISS_KEY, '1')
    setOpen(false)
  }

  if (!event || !open) return null

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="安装 BLOGHUB"
      className="fixed inset-x-2 bottom-16 tablet:bottom-4 tablet:left-auto tablet:right-4 tablet:inset-x-auto tablet:max-w-sm z-50 animate-fade-in"
    >
      <div className="bg-paper border border-border-strong rounded-control p-3 flex items-start gap-3">
        <BrandMark size={40} className="shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="text-h2 text-text font-serif mb-1">安装 BLOGHUB</div>
          <p className="text-meta text-meta">
            添加到主屏，随时回来阅读。
          </p>
          <div className="flex items-center gap-2 mt-2">
            <Button variant="primary" size="sm" onClick={handleInstall}>
              <Download size={14} strokeWidth={1.5} />
              安装
            </Button>
            <Button variant="text" size="sm" onClick={handleDismiss}>
              以后再说
            </Button>
          </div>
        </div>
        <IconButton label="关闭" size="sm" onClick={handleDismiss}>
          <X size={16} strokeWidth={1.5} />
        </IconButton>
      </div>
    </div>
  )
}
