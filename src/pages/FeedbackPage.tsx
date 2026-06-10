import { useNavigate, Link } from 'react-router-dom'
import { MessageSquare, ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

const feedbackTypes = [
  { slug: 'submit-blog', icon: '🐝', labelKey: 'Submit a blog', desc: '发现一个新的好博客想推荐' },
  { slug: 'bug', icon: '🪲', labelKey: 'Report a bug', desc: '页面有 bug 或显示异常' },
  { slug: 'suggestion', icon: '💡', labelKey: 'Content suggestion', desc: '对内容分类或专题的建议' },
  { slug: 'other', icon: '✉️', labelKey: 'Other', desc: '其他想说的' },
] as const

export function FeedbackPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  return (
    <div className="max-w-prose mx-auto space-y-4">
      <header className="flex items-center gap-2">
        <MessageSquare size={20} strokeWidth={1.5} className="text-meta" />
        <h1 className="font-serif text-h1 text-text">{t('Feedback')}</h1>
      </header>

      <p className="text-body text-text">
        我们珍视每一条反馈。无论是报告问题、推荐博客，还是聊聊想法——都欢迎。
      </p>

      <ul className="border-y border-border-soft divide-y divide-border-soft">
        {feedbackTypes.map((f) => (
          <li key={f.slug}>
            <button
              type="button"
              onClick={() => navigate(`/me/feedback/${f.slug}`)}
              className="flex items-center gap-3 w-full h-16 px-1 text-left hover:bg-hover transition-colors duration-fast"
            >
              <span className="text-h2" aria-hidden>{f.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="text-body text-text">{t(f.labelKey)}</div>
                <p className="text-meta text-meta truncate">{f.desc}</p>
              </div>
              <ArrowRight size={16} strokeWidth={1.5} className="text-meta" />
            </button>
          </li>
        ))}
      </ul>

      <p className="text-meta text-meta text-center">
        「提交博客」是反馈的子类 — 降低门槛，让我们更易收到。
      </p>

      <div className="text-center">
        <Link to="/me" className="text-meta text-meta hover:underline">
          返回我的
        </Link>
      </div>
    </div>
  )
}
