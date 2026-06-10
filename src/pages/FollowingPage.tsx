import { Link } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import { useApiOrMock } from '@/lib/hooks'
import { api } from '@/lib/api'
import { mockBlogs } from '@/data/mock'
import { Skeleton } from '@/components/primitives/Skeleton'
import { EmptyState } from '@/components/primitives/EmptyState'
import type { Blog } from '@/types/domain'

export function FollowingPage() {
  const { data, isLoading } = useApiOrMock<Blog[]>(
    ['me', 'following'],
    () => api.myFollowing(),
    mockBlogs.slice(0, 3), // 临时用 mock 演示
  )

  return (
    <div className="max-w-prose mx-auto space-y-4">
      <header className="flex items-center gap-2">
        <UserPlus size={20} strokeWidth={1.5} className="text-meta" />
        <h1 className="font-serif text-h1 text-text">关注</h1>
      </header>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-16 rounded-card" />
          ))}
        </div>
      ) : !data || data.length === 0 ? (
        <EmptyState
          title="还没有关注博客"
          description="在文章卡片或博客主页上点击「+ 关注」后会出现在这里。"
          action={
            <Link to="/explore" className="text-amber hover:underline">
              去探索页发现
            </Link>
          }
        />
      ) : (
        <ul className="border-y border-border-soft divide-y divide-border-soft">
          {data.map((blog) => (
            <li key={blog.id}>
              <Link
                to={`/blog/${blog.id}`}
                className="flex items-center gap-3 py-3 px-1 hover:bg-hover transition-colors duration-fast"
                style={{ textDecoration: 'none' }}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-h2 font-serif text-text">{blog.name}</div>
                  {blog.description && (
                    <p className="text-meta text-meta truncate">{blog.description}</p>
                  )}
                </div>
                <div className="text-meta text-meta tabular-nums">
                  {blog.post_count ?? 0} 篇
                </div>
                <span className="text-meta text-meta">›</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
