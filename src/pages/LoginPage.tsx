import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/primitives/Button'
import { BrandMark } from '@/components/brand/BrandMark'
import { api, ApiError } from '@/lib/api'
import { useAuthStore } from '@/stores/auth'
import { toast } from '@/components/system/Toast'

export function LoginPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const setUser = useAuthStore((s) => s.setUser)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      await api.login({ email, password })
      const user = await api.me()
      setUser(user)
      toast.success('登录成功')
      navigate(-1)  // 回上一级
    } catch (e) {
      const msg = e instanceof ApiError ? e.detail : '登录失败，请稍后重试'
      setError(msg)
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-prose mx-auto py-4 space-y-5">
      <div className="flex flex-col items-center gap-2 mb-4">
        <BrandMark size={64} />
        <h1 className="font-serif text-h1 text-text">{t('Log in')}</h1>
        <p className="text-meta text-meta">登录后即可点赞、收藏、关注</p>
      </div>

      <form className="space-y-3" onSubmit={handleSubmit}>
        <label className="block space-y-1">
          <span className="text-meta text-meta">邮箱</span>
          <input
            type="email"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full h-10 px-3 bg-paper border border-border-soft rounded-control text-body text-text focus:border-border-strong outline-none"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-meta text-meta">密码</span>
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-10 px-3 bg-paper border border-border-soft rounded-control text-body text-text focus:border-border-strong outline-none"
          />
        </label>

        {error && <p className="text-meta text-red">{error}</p>}

        <Button type="submit" variant="primary" size="lg" className="w-full" loading={submitting}>
          {t('Log in')}
        </Button>
      </form>

      <p className="text-center text-meta text-meta">
        还没有账号？
        <Link to="/register" className="text-amber hover:underline ml-1">
          {t('Sign up')}
        </Link>
      </p>
    </div>
  )
}
