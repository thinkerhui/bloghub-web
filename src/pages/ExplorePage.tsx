import { useTranslation } from 'react-i18next'
import { mockBlogs } from '@/data/mock'
import { SearchBar } from '@/components/business/SearchBar'
import { TopicChip } from '@/components/business/TopicChip'

const topics = [
  { slug: 'tech', name: '技术' },
  { slug: 'design', name: '设计' },
  { slug: 'writing', name: '写作' },
  { slug: 'indie', name: '独立开发' },
  { slug: 'rust', name: 'Rust' },
  { slug: 'python', name: 'Python' },
  { slug: 'typography', name: '字体与排版' },
  { slug: 'craft', name: '手艺' },
]

export function ExplorePage() {
  const { t } = useTranslation()
  return (
    <div className="space-y-5">
      <SearchBar />

      <section>
        <h2 className="font-serif text-h2 text-text mb-3">{t('Topics')}</h2>
        <div className="flex flex-wrap gap-x-5 gap-y-2">
          {topics.map((t) => (
            <TopicChip key={t.slug} slug={t.slug} name={t.name} />
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-serif text-h2 text-text mb-3">{t('Trending Blogs')}</h2>
        <ol className="space-y-1">
          {mockBlogs.map((blog, idx) => (
            <li
              key={blog.id}
              className="flex items-baseline gap-3 py-2 border-b border-border-soft last:border-0"
            >
              <span className="font-serif text-h2 text-meta tabular-nums w-6 text-right shrink-0">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <div className="flex-1 min-w-0">
                <a
                  href={`/blog/${blog.id}`}
                  className="text-body text-text hover:text-amber"
                  style={{ textDecoration: 'none' }}
                >
                  {blog.name}
                </a>
                {blog.description && (
                  <p className="text-meta text-meta truncate">{blog.description}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
