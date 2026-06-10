import { useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { mockPosts, mockBlogs } from '@/data/mock'
import { Tag } from '@/components/primitives/Tag'
import { AuthorMeta } from '@/components/business/AuthorMeta'
import { Button } from '@/components/primitives/Button'
import { EmptyState } from '@/components/primitives/EmptyState'
import { useAnalytics } from '@/lib/analytics'

export function ArticlePage() {
  const { t } = useTranslation()
  const analytics = useAnalytics()
  const { id } = useParams<{ id: string }>()
  const post = mockPosts.find((p) => p.id === Number(id))
  const blog = post ? mockBlogs.find((b) => b.id === post.blog_id) : null

  // 进入文章 = read_start
  useEffect(() => {
    if (post) analytics.readStart(post.id)
    return () => {
      if (post) analytics.readDwell(post.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [post?.id])

  if (!post || !blog) {
    return <EmptyState title="文章不存在" />
  }

  function handleOutbound(e: React.MouseEvent) {
    e.preventDefault()
    analytics.clickOutbound(post!.id, post!.url)
    // 给浏览器一点点时间把事件发出
    setTimeout(() => window.open(post!.url, '_blank', 'noopener,noreferrer'), 50)
  }

  return (
    <article className="max-w-prose mx-auto space-y-4">
      <header className="space-y-3">
        <div className="text-meta text-meta">
          <Link to={`/blog/${blog.id}`} className="hover:underline">{blog.name}</Link>
        </div>

        <h1 className="font-serif text-h1 text-text leading-tight">
          {post.title}
        </h1>

        <AuthorMeta
          author={post.author}
          publishedAt={post.published_at}
          readTimeMin={post.read_time_min}
          variant="stacked"
        />

        {post.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Tag key={tag}>{tag}</Tag>
            ))}
          </div>
        )}
      </header>

      <hr className="border-border-soft" />

      {post.summary && (
        <p className="text-body text-text leading-relaxed">{post.summary}</p>
      )}

      <p className="text-meta text-meta italic border-l-2 border-amber pl-2">
        {t('Read original')}：在 BLOGHUB 我们不保存全文，原汁原味的阅读请到作者的博客。
      </p>

      <div className="pt-2">
        <Button
          variant="primary"
          size="lg"
          asChild
        >
          <a
            href={post.url}
            onClick={handleOutbound}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2"
          >
            {t('Read original')}
            <ArrowUpRight size={18} strokeWidth={1.5} />
          </a>
        </Button>
      </div>
    </article>
  )
}
