import { useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/primitives/Button'
import { api, ApiError } from '@/lib/api'
import { ArrowLeft } from 'lucide-react'

type FormType = 'submit-blog' | 'bug' | 'suggestion' | 'other'
type ApiType = 'submit_blog' | 'bug' | 'suggestion' | 'other'

const TITLES: Record<FormType, string> = {
  'submit-blog': '提交博客',
  bug: '报告问题',
  suggestion: '内容建议',
  other: '其他反馈',
}

const API_TYPE_MAP: Record<FormType, ApiType> = {
  'submit-blog': 'submit_blog',
  bug: 'bug',
  suggestion: 'suggestion',
  other: 'other',
}

export function FeedbackSubmitPage() {
  const { t } = useTranslation()
  const { type } = useParams<{ type: string }>()
  const navigate = useNavigate()

  const formType: FormType | undefined = (['submit-blog', 'bug', 'suggestion', 'other'] as const).find((x) => x === type)
  if (!formType) {
    return (
      <div className="max-w-prose mx-auto py-6 text-center">
        <p>无效的反馈类型</p>
        <Link to="/me/feedback" className="text-amber hover:underline">返回</Link>
      </div>
    )
  }

  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 各类型字段
  const [url, setUrl] = useState('')
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [description, setDescription] = useState('')
  const [steps, setSteps] = useState('')
  const [content, setContent] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    const payload: Record<string, unknown> = {}
    if (formType === 'submit-blog') {
      payload.url = url
      payload.name = name
      payload.note = note
    } else if (formType === 'bug') {
      payload.description = description
      payload.steps = steps
    } else {
      payload.content = content
    }

    try {
      await api.submitFeedback({ type: API_TYPE_MAP[formType as FormType], payload })
      setSubmitted(true)
    } catch (e) {
      if (e instanceof ApiError) setError(e.detail)
      else setError('提交失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <div className="max-w-prose mx-auto py-6 text-center space-y-3">
        <h1 className="font-serif text-h1 text-text">{TITLES[formType]}</h1>
        <p className="text-body text-text">{t('Thanks for the feedback')}</p>
        <Button variant="ghost" onClick={() => navigate('/me')}>回到我的</Button>
      </div>
    )
  }

  return (
    <div className="max-w-prose mx-auto space-y-4">
      <Link to="/me/feedback" className="inline-flex items-center gap-1 text-meta text-meta hover:text-text">
        <ArrowLeft size={14} strokeWidth={1.5} /> 返回
      </Link>

      <h1 className="font-serif text-h1 text-text">{TITLES[formType]}</h1>

      <form onSubmit={handleSubmit} className="space-y-3">
        {formType === 'submit-blog' && (
          <>
            <Field label="博客 URL *" required>
              <input type="url" required value={url} onChange={(e) => setUrl(e.target.value)}
                className="form-input" placeholder="https://example.com" />
            </Field>
            <Field label="博客名称">
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="form-input" />
            </Field>
            <Field label="备注（可选）">
              <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="form-input" />
            </Field>
          </>
        )}

        {formType === 'bug' && (
          <>
            <Field label="问题描述 *" required>
              <textarea required value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="form-input" />
            </Field>
            <Field label="复现步骤">
              <textarea value={steps} onChange={(e) => setSteps(e.target.value)} rows={4} className="form-input"
                placeholder="1. ...&#10;2. ..." />
            </Field>
          </>
        )}

        {formType === 'suggestion' && (
          <Field label="建议 *" required>
            <textarea required value={content} onChange={(e) => setContent(e.target.value)} rows={5} className="form-input" />
          </Field>
        )}

        {formType === 'other' && (
          <Field label="想说的 *" required>
            <textarea required value={content} onChange={(e) => setContent(e.target.value)} rows={5} className="form-input" />
          </Field>
        )}

        {error && <p className="text-meta text-red">{error}</p>}

        <Button type="submit" variant="primary" size="lg" loading={submitting} className="w-full">
          提交
        </Button>
      </form>

      <style>{`
        .form-input {
          width: 100%;
          padding: 10px 12px;
          background: var(--bg-paper);
          border: 1px solid var(--border-soft);
          border-radius: var(--radius-control);
          color: var(--text-primary);
          font-size: 15px;
          line-height: 1.5;
          font-family: inherit;
        }
        .form-input:focus {
          outline: none;
          border-color: var(--border-strong);
        }
      `}</style>
    </div>
  )
}

function Field({ label, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block space-y-1">
      <span className="text-meta text-meta">{label}</span>
      {children}
    </label>
  )
}
