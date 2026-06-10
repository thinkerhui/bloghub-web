import { Routes, Route } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { HomePage } from '@/pages/HomePage'
import { ExplorePage } from '@/pages/ExplorePage'
import { SearchPage } from '@/pages/SearchPage'
import { TopicPage } from '@/pages/TopicPage'
import { MePage } from '@/pages/MePage'
import { LoginPage } from '@/pages/LoginPage'
import { BlogPage } from '@/pages/BlogPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { HistoryPage } from '@/pages/HistoryPage'
import { FavoritesPage } from '@/pages/FavoritesPage'
import { FollowingPage } from '@/pages/FollowingPage'
import { SettingsPage } from '@/pages/SettingsPage'
import { FeedbackPage } from '@/pages/FeedbackPage'
import { FeedbackSubmitPage } from '@/pages/FeedbackSubmitPage'

export function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route path="/explore/search" element={<SearchPage />} />
        <Route path="/explore/topic/:slug" element={<TopicPage />} />
        <Route path="/blog/:id" element={<BlogPage />} />
        <Route path="/me" element={<MePage />} />
        <Route path="/me/history" element={<HistoryPage />} />
        <Route path="/me/favorites" element={<FavoritesPage />} />
        <Route path="/me/following" element={<FollowingPage />} />
        <Route path="/me/settings" element={<SettingsPage />} />
        <Route path="/me/feedback" element={<FeedbackPage />} />
        <Route path="/me/feedback/:type" element={<FeedbackSubmitPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
