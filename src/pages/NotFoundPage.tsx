import { Link } from 'react-router-dom'
import { BrandMark } from '@/components/brand/BrandMark'

export function NotFoundPage() {
  return (
    <div className="max-w-prose mx-auto py-6 flex flex-col items-center text-center space-y-3">
      <BrandMark size={120} className="opacity-70" />
      <h1 className="font-serif text-h1 text-text">404</h1>
      <p className="text-meta text-meta">这朵花还没开。</p>
      <Link
        to="/"
        className="text-amber hover:underline"
      >
        回到首页
      </Link>
    </div>
  )
}
